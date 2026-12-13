/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：收藏与评论（都需要登录）
 */
'use strict';

const sscFavoriteModel = require('../models/sscFavoriteModel');
const sscCommentModel = require('../models/sscCommentModel');
const sscPlaceModel = require('../models/sscPlaceModel');
const { sscRequireUser } = require('../middleware/sscAuth');
const { sscOk, SscApiError } = require('../utils/sscResponse');
const { sscInt, sscPaging } = require('../utils/sscParams');

/* GET /api/favorite/list */
async function sscFavoriteList(req, res) {
  const user = await sscRequireUser(req);
  const { page, size, offset } = sscPaging(req.query);
  const result = await sscFavoriteModel.listByUser(user.id, size, offset);
  sscOk(res, { total: result.total, page, size, hasMore: offset + result.list.length < result.total, list: result.list });
}

/* POST /api/favorite/toggle { placeId } */
async function sscFavoriteToggle(req, res) {
  const user = await sscRequireUser(req);
  const placeId = Number((req.body || {}).placeId);
  if (!placeId) throw new SscApiError(400, '缺少地点 id');
  if (!(await sscPlaceModel.exists(placeId))) throw new SscApiError(404, '地点不存在');

  const favoriteId = await sscFavoriteModel.findOne(user.id, placeId);
  if (favoriteId) {
    await sscFavoriteModel.removeById(favoriteId);
    return sscOk(res, { favorite: false }, '已取消收藏');
  }
  await sscFavoriteModel.add(user.id, placeId);
  return sscOk(res, { favorite: true }, '已加入收藏');
}

/* POST /api/comment/add { placeId, rating, content } */
async function sscCommentAdd(req, res) {
  const user = await sscRequireUser(req);
  const body = req.body || {};
  const placeId = Number(body.placeId);
  const rating = sscInt(body.rating, 5, 1, 5);
  const content = String(body.content || '').trim();
  if (!placeId) throw new SscApiError(400, '缺少地点 id');
  if (content.length < 5 || content.length > 200) throw new SscApiError(400, '评论内容需 5-200 字');
  if (!(await sscPlaceModel.exists(placeId))) throw new SscApiError(404, '地点不存在');
  await sscCommentModel.add({ placeId, userId: user.id, rating, content });
  sscOk(res, { rating, content }, '评论已发布');
}

module.exports = { sscFavoriteList, sscFavoriteToggle, sscCommentAdd };
