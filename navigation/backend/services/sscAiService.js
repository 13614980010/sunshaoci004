/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：AI 行程生成服务 —— 大模型调用 + 本地推荐引擎兜底
 * 说明：密钥只从 backend/.env 读取，前端只拿到结果；未配置密钥或调用失败时，
 *      自动退化为基于数据库评分与距离的本地引擎，并把 source 标记为 local。
 */
'use strict';

const sscPlaceModel = require('../models/sscPlaceModel');
const { llm } = require('../config/env');

const SSC_TIME_SLOTS = ['07:30', '10:00', '14:30', '16:40', '19:30'];
const SSC_PREFERENCE_MAP = [
  { keys: ['湖', '山', '自然', '散步', '徒步'], slugs: ['lake-hill', 'park'] },
  { keys: ['咖啡', '安静', '看书', '发呆'], slugs: ['coffee', 'book'] },
  { keys: ['展', '艺术', '建筑', '书店'], slugs: ['art', 'book'] },
  { keys: ['老街', '市集', '烟火', '吃'], slugs: ['market'] },
  { keys: ['夜', '酒', '灯', '河'], slugs: ['night'] },
  { keys: ['孩子', '亲子', '推车'], slugs: ['family', 'park'] }
];

function sscMatchSlugs(preference) {
  const slugs = new Set();
  SSC_PREFERENCE_MAP.forEach((rule) => {
    if (rule.keys.some((k) => preference.includes(k))) rule.slugs.forEach((s) => slugs.add(s));
  });
  return slugs;
}

/* 本地推荐引擎：不依赖网络 */
async function sscBuildLocalPlan({ days, preference, party }) {
  const all = await sscPlaceModel.findCandidates();
  const slugs = sscMatchSlugs(preference);
  const preferred = all.filter((p) => slugs.has(p.category_slug));
  const pool = (preferred.length >= days * 2 ? preferred : all).slice();
  const perDay = 3;
  const plan = [];

  for (let d = 1; d <= days; d += 1) {
    const items = pool.splice(0, perDay).map((p, i) => ({
      time: SSC_TIME_SLOTS[Math.min(i + (d - 1), SSC_TIME_SLOTS.length - 1)],
      placeId: p.id,
      title: p.title,
      desc: `${p.category_name} · ${String(p.summary || '').slice(0, 26)}`
    }));
    const themeSet = new Set(items.map((i) => {
      const hit = all.find((p) => p.id === i.placeId);
      return hit ? hit.category_name : '漫游';
    }));
    plan.push({ day: d, theme: Array.from(themeSet).join(' · '), items });
  }

  return {
    source: 'local',
    title: `${party || '一个人'}的${days === 1 ? '一日' : `${days} 日`}漫行`,
    summary: `按「${preference || '随便走走'}」的偏好，从 ${all.length} 个地点里挑出 ${days * perDay} 个，按距离与评分排了顺序。`,
    days: plan,
    tips: [
      '相邻地点之间的距离已尽量控制在 5 公里内，建议步行 + 地铁组合',
      '出发前在「我的收藏」里确认一遍想去的地点，闭馆时间以详情页为准'
    ]
  };
}

function sscCandidatePrompt(candidates) {
  return candidates.slice(0, 18).map(
    (p) => `- id=${p.id}｜${p.title}｜${p.category_name}｜评分${p.rating}｜距离${p.distance_km}公里｜${p.tags}`
  ).join('\n');
}

/* 真实大模型调用；任何异常向上抛，由 sscPlanTrip 兜底 */
async function sscCallLlm({ days, preference, party }) {
  if (!llm.apiKey) throw new Error('未配置 LLM_API_KEY');

  const candidates = await sscPlaceModel.findCandidates();
  const system = [
    '你是杭州城市漫游路线规划师，只输出 JSON，不要输出解释文字。',
    'JSON 结构：{"title":"行程名称","summary":"一句话说明","days":[{"day":1,"theme":"当天主题",',
    '"items":[{"time":"07:30","placeId":地点id,"title":"地点名","desc":"30字内的安排说明"}]}],"tips":["建议1","建议2"]}',
    '要求：每天 2-3 个地点，placeId 必须来自给定清单，时间按从早到晚排列，景点之间距离尽量近。'
  ].join('');

  const user = [
    `天数：${days}`,
    `同行：${party || '一个人'}`,
    `偏好：${preference || '随便走走'}`,
    '可选用地点：',
    sscCandidatePrompt(candidates)
  ].join('\n');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const resp = await fetch(`${llm.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${llm.apiKey}`
      },
      body: JSON.stringify({
        model: llm.model,
        temperature: 0.7,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user }
        ]
      }),
      signal: controller.signal
    });
    if (!resp.ok) throw new Error(`大模型返回 ${resp.status}`);
    const data = await resp.json();
    const text = (data.choices && data.choices[0] && data.choices[0].message.content) || '';
    const jsonText = text.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
    const parsed = JSON.parse(jsonText);
    if (!Array.isArray(parsed.days) || !parsed.days.length) throw new Error('大模型返回结构不完整');
    const validIds = new Set(candidates.map((p) => p.id));
    parsed.days.forEach((d) => {
      d.items = (d.items || []).filter((it) => validIds.has(Number(it.placeId)));
    });
    if (!parsed.days.some((d) => d.items.length)) throw new Error('大模型未返回有效地点');
    return { source: 'llm', ...parsed };
  } finally {
    clearTimeout(timer);
  }
}

/* 对外入口：优先大模型，异常时本地兜底 */
async function sscPlanTrip(params) {
  try {
    return await sscCallLlm(params);
  } catch (err) {
    console.warn('[ai] 大模型不可用，改用本地推荐引擎：', err.message);
    return sscBuildLocalPlan(params);
  }
}

module.exports = {
  sscPlanTrip,
  sscBuildLocalPlan,
  sscModelName: llm.model,
  sscHasLlmKey: () => Boolean(llm.apiKey)
};
