/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：登录态解析与接口鉴权中间件
 * 说明：Authorization: Bearer <token> → 查 ssc_session 并校验过期时间与账号状态；
 *      普通接口要求登录，/api/admin/* 额外要求 role=admin。
 */
'use strict';

const sscSessionModel = require('../models/sscSessionModel');
const { SscApiError } = require('../utils/sscResponse');

function sscTokenOf(req) {
  const auth = req.headers.authorization || '';
  const matched = auth.match(/^Bearer\s+(\S+)$/i);
  return matched ? matched[1] : '';
}

/* 可选登录：有 token 就解析，没有就返回 null（详情页收藏状态、AI 行程存库都用到） */
async function sscResolveUser(req) {
  const token = sscTokenOf(req);
  if (!token) return null;
  const user = await sscSessionModel.findValidUser(token);
  return user || null;
}

/* 必须登录 */
async function sscRequireUser(req) {
  const user = await sscResolveUser(req);
  if (!user) throw new SscApiError(401, '未登录或登录状态已失效');
  return user;
}

/* 必须是管理员 */
async function sscRequireAdmin(req) {
  const user = await sscRequireUser(req);
  if (user.role !== 'admin') throw new SscApiError(403, '没有后台管理权限');
  return user;
}

module.exports = { sscTokenOf, sscResolveUser, sscRequireUser, sscRequireAdmin };
