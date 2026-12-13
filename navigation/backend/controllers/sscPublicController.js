/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：前台公共接口控制器（分类、地点列表、详情、搜索、推荐、验证码）
 */
'use strict';

const sscCategoryModel = require('../models/sscCategoryModel');
const sscPlaceModel = require('../models/sscPlaceModel');
const sscCommentModel = require('../models/sscCommentModel');
const sscFavoriteModel = require('../models/sscFavoriteModel');
const { sscResolveUser } = require('../middleware/sscAuth');
const { sscOk, sscPage, SscApiError } = require('../utils/sscResponse');
const { sscInt, sscPaging, sscKeyword, sscLike } = require('../utils/sscParams');
const { sscNewCaptcha } = require('../utils/sscCaptcha');

/* GET /api/category/list */
async function sscCategoryList(req, res) {
  const list = await sscCategoryModel.listWithCount();
  sscOk(res, { list, total: list.length });
}

/* GET /api/place/list?page=&size=&categoryId=&kw=&sort= */
async function sscPlaceList(req, res) {
  const { page, size, offset } = sscPaging(req.query);
  const categoryId = sscInt(req.query.categoryId, 0, 0, 9999);
  const keyword = sscKeyword(req.query.kw);
  const sort = String(req.query.sort || 'recommend');
  const result = await sscPlaceModel.list({
    categoryId, keyword, like: keyword ? sscLike(keyword) : '', sort, size, offset
  });
  sscPage(res, { total: result.total, page, size, list: result.list });
}

/* GET /api/place/detail?id= */
async function sscPlaceDetail(req, res) {
  const id = sscInt(req.query.id, 0, 1, 999999);
  if (!id) throw new SscApiError(400, '缺少地点 id');
  const place = await sscPlaceModel.findDetail(id);
  if (!place) throw new SscApiError(404, '地点不存在或已下架');
  await sscPlaceModel.incrementViews(id);
  place.views += 1;

  const user = await sscResolveUser(req);
  place.isFavorite = user ? Boolean(await sscFavoriteModel.findOne(user.id, id)) : false;

  const related = await sscPlaceModel.findRelated(id, place.category_id);
  sscOk(res, { place, related });
}

/* GET /api/place/search?kw=&page=&size= */
async function sscPlaceSearch(req, res) {
  const keyword = sscKeyword(req.query.kw);
  if (!keyword) throw new SscApiError(400, '请输入搜索关键词');
  const { page, size, offset } = sscPaging(req.query);
  const result = await sscPlaceModel.search({
    keyword,
    like: sscLike(keyword),
    prefixLike: `${keyword.replace(/[\\%_]/g, (ch) => `\\${ch}`)}%`,
    size,
    offset
  });
  sscPage(res, { total: result.total, page, size, list: result.list });
}

/* GET /api/place/recommend?limit=&excludeId= */
async function sscPlaceRecommend(req, res) {
  const limit = sscInt(req.query.limit, 6, 1, 20);
  const excludeId = sscInt(req.query.excludeId, 0, 0, 999999);
  const list = await sscPlaceModel.findFeatured(excludeId, limit);
  sscOk(res, { list });
}

/* GET /api/captcha */
function sscCaptcha(_req, res) {
  sscOk(res, sscNewCaptcha());
}

/* GET /api/comment/list?placeId=&page=&size= */
async function sscCommentList(req, res) {
  const placeId = sscInt(req.query.placeId, 0, 1, 999999);
  if (!placeId) throw new SscApiError(400, '缺少地点 id');
  const { page, size, offset } = sscPaging(req.query);
  const result = await sscCommentModel.listByPlace(placeId, size, offset);
  sscOk(res, { total: result.total, page, size, list: result.list });
}

module.exports = {
  sscCategoryList, sscPlaceList, sscPlaceDetail, sscPlaceSearch, sscPlaceRecommend, sscCaptcha, sscCommentList
};
