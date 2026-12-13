/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：AI 行程规划与我的行程
 * 说明：未登录也能生成（不落库），登录后自动存入 ssc_plan。
 */
'use strict';

const sscPlanModel = require('../models/sscPlanModel');
const { sscResolveUser, sscRequireUser } = require('../middleware/sscAuth');
const { sscPlanTrip, sscHasLlmKey } = require('../services/sscAiService');
const { sscOk } = require('../utils/sscResponse');
const { sscInt, sscKeyword } = require('../utils/sscParams');

/* POST /api/ai/plan { days, preference, party } */
async function sscAiPlan(req, res) {
  const body = req.body || {};
  const days = sscInt(body.days, 1, 1, 3);
  const preference = sscKeyword(body.preference, 40);
  const party = sscKeyword(body.party, 12);
  const plan = await sscPlanTrip({ days, preference, party });

  const user = await sscResolveUser(req);
  if (user) {
    await sscPlanModel.add({
      userId: user.id,
      title: plan.title || '我的行程',
      days,
      preference,
      party,
      content: JSON.stringify(plan),
      source: plan.source
    });
  }
  sscOk(
    res,
    { plan, llmEnabled: sscHasLlmKey() },
    plan.source === 'llm' ? '已由大模型生成' : '已由本地推荐引擎生成'
  );
}

/* GET /api/plan/list */
async function sscPlanList(req, res) {
  const user = await sscRequireUser(req);
  const list = await sscPlanModel.listByUser(user.id, 10);
  sscOk(res, { list });
}

module.exports = { sscAiPlan, sscPlanList };
