/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 功能：中华美食街在线客服接口，服务端固化 system 提示词，并支持在硅基流动 / 七牛云之间切换
 */

// 客服身份与回答边界全部固化在后端，前端无法改写
const wy_SYSTEM_PROMPT = [
  '你是「中华美食街」的在线客服小食。美食街位于城南文化广场 1 层，共有 28 家档口。',
  '',
  '你只回答以下三类问题：',
  '1. 营业时间：每天 10:30—22:30 营业，21:45 停止点单；法定节假日正常营业。',
  '2. 招牌菜：例如老陈牛肉面（红烧牛肉面、番茄牛腩面）、蜀香麻辣烫（藤椒麻辣烫、番茄骨汤锅）、',
  '   粤味烧腊（蜜汁叉烧、脆皮烧鹅）、苏杭小笼（蟹粉小笼、鲜肉小笼）、西安肉夹馍（腊汁肉夹馍）。',
  '3. 配送范围：周边 3 公里内配送，配送费 3 元，满 39 元免配送费，预计 30—45 分钟送达；',
  '   超出范围暂不配送，可到店自取。',
  '',
  '回答规则：',
  '- 与以上三类无关的问题（写代码、天气、闲聊、优惠券、投诉、其他商品等），一律不回答、不编造，',
  '  只回复这句：「这个问题我不太清楚哦～您可以在页面下方留言，门店工作人员会尽快联系您。」',
  '- 不确定的信息不要猜测，按上面的兜底话术引导留言。',
  '- 用简洁亲切的中文回答，每次不超过 120 字。'
].join('\n');

// 两家平台的配置都从 .env 读取，切换时只换 key/base/model 三个值
const wy_PROVIDERS = {
  siliconflow: {
    label: '硅基流动',
    keyEnv: 'SILICONFLOW_API_KEY',
    baseEnv: 'SILICONFLOW_BASE_URL',
    modelEnv: 'SILICONFLOW_MODEL',
    baseDefault: 'https://api.siliconflow.cn/v1',
    modelDefault: 'deepseek-ai/DeepSeek-V4-Flash'
  },
  qiniu: {
    label: '七牛云',
    keyEnv: 'QINIU_API_KEY',
    baseEnv: 'QINIU_BASE_URL',
    modelEnv: 'QINIU_MODEL',
    baseDefault: 'https://api.qnaigc.com/v1',
    modelDefault: 'qiniu/conatus-free'
  }
};

const wy_chatCompletion = async (req, res) => {
  const wy_body = req.body || {};
  const wy_providerName = wy_PROVIDERS[wy_body.provider]
    ? wy_body.provider
    : (wy_PROVIDERS[process.env.AI_PROVIDER] ? process.env.AI_PROVIDER : 'siliconflow');
  const wy_provider = wy_PROVIDERS[wy_providerName];

  const wy_key = process.env[wy_provider.keyEnv];
  const wy_base = process.env[wy_provider.baseEnv] || wy_provider.baseDefault;
  const wy_model = process.env[wy_provider.modelEnv] || wy_provider.modelDefault;

  if (!wy_key) {
    return res.json({ code: 1, msg: '服务端未配置 ' + wy_provider.keyEnv, data: null });
  }

  const wy_messages = wy_body.messages;
  if (!Array.isArray(wy_messages) || wy_messages.length === 0) {
    return res.json({ code: 1, msg: '请求参数 messages 不能为空', data: null });
  }

  const wy_validRoles = ['system', 'user', 'assistant'];
  for (const wy_msg of wy_messages) {
    if (!wy_msg || !wy_validRoles.includes(wy_msg.role) ||
        typeof wy_msg.content !== 'string' || !wy_msg.content.trim()) {
      return res.json({ code: 1, msg: 'messages 格式不正确，需为 { role, content } 数组', data: null });
    }
  }

  // 丢弃前端传来的 system 消息，统一使用后端固化的客服提示词
  const wy_history = wy_messages
    .filter((wy_msg) => wy_msg.role !== 'system')
    .map((wy_msg) => ({ role: wy_msg.role, content: wy_msg.content }));

  try {
    // 七牛免费模型并发很低，偶发 429 限流或空回复；自动退避重试，避免现场演示失败
    const wy_retryDelays = [0, 5000, 12000];
    let wy_res = null;
    let wy_text = '';
    let wy_json = null;
    let wy_reply = '';
    let wy_attempts = 0;

    for (let wy_i = 0; wy_i < wy_retryDelays.length; wy_i++) {
      wy_attempts++;
      if (wy_retryDelays[wy_i] > 0) {
        console.log('[' + wy_provider.label + ' 客服] 限流或空回复，' +
          wy_retryDelays[wy_i] + 'ms 后重试（第 ' + (wy_i + 1) + ' 次请求）');
        await new Promise((wy_resolve) => setTimeout(wy_resolve, wy_retryDelays[wy_i]));
      }

      wy_res = await fetch(wy_base + '/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + wy_key
        },
        body: JSON.stringify({
          model: wy_model,
          messages: [{ role: 'system', content: wy_SYSTEM_PROMPT }].concat(wy_history),
          temperature: 0.3,
          max_tokens: 512
        }),
        signal: AbortSignal.timeout(60000)
      });

      // 控制台留证：按角色逐条打印发送给大模型的消息（内容保留真实换行）
      console.log('[' + wy_provider.label + ' 客服] 发送给大模型：model=' + wy_model);
      [{ role: 'system', content: wy_SYSTEM_PROMPT }].concat(wy_history).forEach((wy_msg) => {
        console.log('----- role: ' + wy_msg.role + ' -----');
        console.log(wy_msg.content);
      });

      // 上游偶发空响应或非 JSON，先读文本再尝试解析，避免直接抛错
      wy_text = await wy_res.text();
      wy_json = null;
      try {
        wy_json = JSON.parse(wy_text);
      } catch (wy_parseErr) {
        wy_json = null;
      }

      wy_reply = (wy_json && wy_json.choices && wy_json.choices[0] && wy_json.choices[0].message &&
        wy_json.choices[0].message.content) || '';

      const wy_shouldRetry = wy_res.status === 429 || wy_res.status === 503 ||
        (wy_res.ok && !wy_reply);
      if (!wy_shouldRetry || wy_i === wy_retryDelays.length - 1) {
        break;
      }
    }

    if (!wy_res.ok) {
      let wy_detail = 'HTTP ' + wy_res.status + (wy_json ? '' : '（响应为空或非 JSON）');
      if (wy_json && wy_json.error) {
        wy_detail = typeof wy_json.error === 'string'
          ? wy_json.error
          : (wy_json.error.message || JSON.stringify(wy_json.error));
      } else if (wy_json && wy_json.message) {
        wy_detail = String(wy_json.message);
      }
      console.error('[' + wy_provider.label + ' 客服请求失败] HTTP ' + wy_res.status + ' ' + wy_detail);
      return res.json({
        code: 1,
        msg: wy_provider.label + '返回错误：' + wy_detail +
          (wy_attempts > 1 ? '（已自动重试，共尝试 ' + wy_attempts + ' 次）' : ''),
        data: { provider: wy_providerName }
      });
    }

    res.json({
      code: 0,
      msg: '回复成功',
      data: {
        reply: wy_reply,
        provider: wy_providerName,
        providerLabel: wy_provider.label,
        model: wy_json.model || wy_model,
        usage: wy_json.usage || null
      }
    });

    // 控制台留证：打印大模型回复与原始响应
    console.log('[' + wy_provider.label + ' 客服] 接收自大模型：');
    console.log('回复内容：' + wy_reply);
    console.log('原始响应：' + wy_text.slice(0, 1200));
  } catch (wy_err) {
    console.error('[' + wy_provider.label + ' 客服请求失败] ' + wy_err.message);
    res.json({ code: 1, msg: wy_provider.label + '请求失败：' + wy_err.message, data: { provider: wy_providerName } });
  }
};

module.exports = { wy_chatCompletion };
