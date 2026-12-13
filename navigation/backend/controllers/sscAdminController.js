/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：后台管理接口控制器（仪表盘统计、地点/分类/用户/评论管理、数据库结构）
 * 说明：统一的 sscRequireAdmin 在路由层挂载；本层只处理参数与业务规则，
 *      数据读写全部通过 models 完成。
 */
'use strict';

const sscPlaceModel = require('../models/sscPlaceModel');
const sscCategoryModel = require('../models/sscCategoryModel');
const sscUserModel = require('../models/sscUserModel');
const sscFavoriteModel = require('../models/sscFavoriteModel');
const sscCommentModel = require('../models/sscCommentModel');
const { sscRequireAdmin } = require('../middleware/sscAuth');
const { sscOk, SscApiError } = require('../utils/sscResponse');
const { sscInt, sscPaging, sscKeyword, sscLike } = require('../utils/sscParams');
const { sscMakeSalt, sscScrypt, sscPasswordValid } = require('../utils/sscHash');
const { sscPublicUser } = require('../controllers/sscAuthController');
const { sscQuery, sscOne } = require('../config/db');
const { db } = require('../config/env');

/* 近 n 天的日期与标签（按本机时区，避免 MySQL 时区设置差异导致错位） */
function sscRecentDays(n) {
  const pad = (v) => String(v).padStart(2, '0');
  const today = new Date();
  const list = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    list.push({
      date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
      label: `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    });
  }
  return list;
}

/* GET /api/admin/stat/overview */
async function sscStatOverview(req, res) {
  await sscRequireAdmin(req);
  const totals = {
    places: await sscPlaceModel.countActive(),
    categories: await sscCategoryModel.countAll(),
    users: await sscUserModel.countAll(),
    favorites: await sscFavoriteModel.countAll(),
    comments: await sscCommentModel.countAll(),
    views: await sscPlaceModel.sumViews()
  };
  const categoryStats = await sscPlaceModel.statByCategory();
  const ratingDist = await sscCommentModel.ratingDistribution();
  const daily = [];
  for (const day of sscRecentDays(7)) {
    daily.push({
      label: day.label,
      favorites: await sscFavoriteModel.countByDay(day.date),
      comments: await sscCommentModel.countByDay(day.date)
    });
  }
  const topPlaces = await sscPlaceModel.statTopViews(5);
  const recentComments = await sscCommentModel.latest(5);
  sscOk(res, { totals, categoryStats, ratingDist, daily, topPlaces, recentComments });
}

/* ---------------- 地点管理 ---------------- */

function sscPlacePayload(body) {
  return {
    title: String(body.title || '').trim(),
    subtitle: String(body.subtitle || '').trim(),
    categoryId: Number(body.categoryId),
    cover: String(body.cover || '').trim(),
    district: String(body.district || '').trim(),
    address: String(body.address || '').trim(),
    distanceKm: Number(body.distanceKm || 0),
    durationMin: Number(body.durationMin || 60),
    rating: Math.min(Math.max(Number(body.rating || 4.8), 0), 5),
    priceLevel: Number(body.priceLevel || 0),
    tags: String(body.tags || '').trim(),
    summary: String(body.summary || '').trim(),
    content: String(body.content || '').trim(),
    tips: String(body.tips || '').trim(),
    openHours: String(body.openHours || '').trim(),
    featured: body.featured ? 1 : 0,
    status: Number(body.status) === 0 ? 0 : 1
  };
}

async function sscAdminPlaceList(req, res) {
  await sscRequireAdmin(req);
  const { page, size, offset } = sscPaging(req.query);
  const keyword = sscKeyword(req.query.kw);
  const categoryId = sscInt(req.query.categoryId, 0, 0, 9999);
  const result = await sscPlaceModel.adminList({
    keyword, like: keyword ? sscLike(keyword) : '', categoryId, size, offset
  });
  sscOk(res, { total: result.total, page, size, list: result.list });
}

async function sscAdminPlaceCreate(req, res) {
  await sscRequireAdmin(req);
  const payload = await sscPlaceModel.assertPayload(sscPlacePayload(req.body || {}), sscCategoryModel);
  const id = await sscPlaceModel.create(payload);
  sscOk(res, { id }, '地点已新增');
}

async function sscAdminPlaceUpdate(req, res) {
  await sscRequireAdmin(req);
  const id = sscInt(req.params.id, 0, 1, 999999);
  if (!(await sscPlaceModel.exists(id))) throw new SscApiError(404, '地点不存在');
  const payload = await sscPlaceModel.assertPayload(sscPlacePayload(req.body || {}), sscCategoryModel);
  await sscPlaceModel.update(id, payload);
  sscOk(res, { id }, '地点已更新');
}

async function sscAdminPlaceRemove(req, res) {
  await sscRequireAdmin(req);
  const id = sscInt(req.params.id, 0, 1, 999999);
  await sscFavoriteModel.removeByPlace(id);
  await sscCommentModel.removeByPlace(id);
  const affected = await sscPlaceModel.remove(id);
  if (!affected) throw new SscApiError(404, '地点不存在');
  sscOk(res, { id }, '地点已删除（关联收藏与评论一并清除）');
}

/* ---------------- 分类管理 ---------------- */

function sscCategoryPayload(body) {
  const payload = {
    name: String(body.name || '').trim(),
    slug: String(body.slug || '').trim(),
    icon: String(body.icon || 'icon-leaf').trim(),
    color: String(body.color || '#2f6a5b').trim(),
    summary: String(body.summary || '').trim(),
    sortNo: Number(body.sortNo || 0)
  };
  if (!payload.name) throw new SscApiError(400, '分类名称不能为空');
  if (!/^[a-z][a-z0-9-]{1,19}$/.test(payload.slug)) throw new SscApiError(400, '英文标识需小写字母开头，2-20 位');
  return payload;
}

async function sscAdminCategoryList(req, res) {
  await sscRequireAdmin(req);
  const { page, size, offset } = sscPaging(req.query, 20);
  const keyword = sscKeyword(req.query.kw);
  const result = await sscCategoryModel.adminList({
    keyword, like: keyword ? sscLike(keyword) : '', size, offset
  });
  sscOk(res, { total: result.total, page, size, list: result.list });
}

async function sscAdminCategoryCreate(req, res) {
  await sscRequireAdmin(req);
  const id = await sscCategoryModel.create(sscCategoryPayload(req.body || {}));
  sscOk(res, { id }, '分类已新增');
}

async function sscAdminCategoryUpdate(req, res) {
  await sscRequireAdmin(req);
  const id = sscInt(req.params.id, 0, 1, 999999);
  const affected = await sscCategoryModel.update(id, sscCategoryPayload(req.body || {}));
  if (!affected) throw new SscApiError(404, '分类不存在');
  sscOk(res, { id }, '分类已更新');
}

async function sscAdminCategoryRemove(req, res) {
  await sscRequireAdmin(req);
  const id = sscInt(req.params.id, 0, 1, 999999);
  const used = await sscCategoryModel.countPlaces(id);
  if (used) throw new SscApiError(409, `该分类下还有 ${used} 个地点，不能删除`);
  const affected = await sscCategoryModel.remove(id);
  if (!affected) throw new SscApiError(404, '分类不存在');
  sscOk(res, { id }, '分类已删除');
}

/* ---------------- 用户管理 ---------------- */

async function sscAdminUserList(req, res) {
  await sscRequireAdmin(req);
  const { page, size, offset } = sscPaging(req.query);
  const keyword = sscKeyword(req.query.kw);
  const result = await sscUserModel.adminList({
    keyword, like: keyword ? sscLike(keyword) : '', size, offset
  });
  sscOk(res, { total: result.total, page, size, list: result.list });
}

async function sscAdminUserCreate(req, res) {
  await sscRequireAdmin(req);
  const body = req.body || {};
  const username = String(body.username || '').trim();
  const password = String(body.password || '');
  if (!/^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(username)) throw new SscApiError(400, '用户名格式不正确');
  if (!sscPasswordValid(password)) throw new SscApiError(400, '密码需 6-20 位且含字母与数字');
  if (await sscUserModel.findByUsername(username)) throw new SscApiError(409, '用户名已存在');

  const nickname = String(body.nickname || '').trim() || username;
  const salt = sscMakeSalt();
  const id = await sscUserModel.create({
    username,
    passwordHash: sscScrypt(password, salt),
    salt,
    nickname,
    phone: String(body.phone || '').trim() || null,
    email: String(body.email || '').trim() || null,
    role: body.role === 'admin' ? 'admin' : 'user'
  });
  sscOk(res, { id }, '用户已新增');
}

async function sscAdminUserUpdate(req, res) {
  const operator = await sscRequireAdmin(req);
  const id = sscInt(req.params.id, 0, 1, 999999);
  const body = req.body || {};
  const user = await sscUserModel.findById(id);
  if (!user) throw new SscApiError(404, '用户不存在');

  const nickname = String(body.nickname || '').trim();
  if (!nickname) throw new SscApiError(400, '昵称不能为空');
  const role = body.role === 'admin' ? 'admin' : 'user';
  const status = Number(body.status) === 0 ? 0 : 1;
  if (id === operator.id && (role !== 'admin' || status === 0)) {
    throw new SscApiError(409, '不能取消自己的管理员身份或停用自己');
  }
  await sscUserModel.updateProfile(id, {
    nickname,
    phone: String(body.phone || '').trim() || null,
    email: String(body.email || '').trim() || null,
    role,
    status
  });
  if (body.password) {
    const password = String(body.password);
    if (!sscPasswordValid(password)) throw new SscApiError(400, '新密码格式不正确');
    const salt = sscMakeSalt();
    await sscUserModel.updatePassword(id, sscScrypt(password, salt), salt);
  }
  sscOk(res, { id }, '用户已更新');
}

async function sscAdminUserRemove(req, res) {
  const operator = await sscRequireAdmin(req);
  const id = sscInt(req.params.id, 0, 1, 999999);
  if (id === operator.id) throw new SscApiError(409, '不能删除当前登录的管理员');
  await sscFavoriteModel.removeByUser(id);
  await sscCommentModel.removeByUser(id);
  const affected = await sscUserModel.remove(id);
  if (!affected) throw new SscApiError(404, '用户不存在');
  sscOk(res, { id }, '用户已删除');
}

/* ---------------- 评论管理 ---------------- */

async function sscAdminCommentList(req, res) {
  await sscRequireAdmin(req);
  const { page, size, offset } = sscPaging(req.query);
  const keyword = sscKeyword(req.query.kw);
  const rawStatus = req.query.status;
  const status = rawStatus === '0' ? 0 : rawStatus === '1' ? 1 : null;
  const result = await sscCommentModel.adminList({
    keyword, like: keyword ? sscLike(keyword) : '', status, size, offset
  });
  sscOk(res, { total: result.total, page, size, list: result.list });
}

async function sscAdminCommentUpdate(req, res) {
  await sscRequireAdmin(req);
  const id = sscInt(req.params.id, 0, 1, 999999);
  const status = Number((req.body || {}).status) === 0 ? 0 : 1;
  const affected = await sscCommentModel.setStatus(id, status);
  if (!affected) throw new SscApiError(404, '评论不存在');
  sscOk(res, { id, status }, status ? '评论已恢复显示' : '评论已隐藏');
}

async function sscAdminCommentRemove(req, res) {
  await sscRequireAdmin(req);
  const id = sscInt(req.params.id, 0, 1, 999999);
  const affected = await sscCommentModel.remove(id);
  if (!affected) throw new SscApiError(404, '评论不存在');
  sscOk(res, { id }, '评论已删除');
}

/* ---------------- 数据库结构（只读） ----------------
   数据来自 information_schema：表名限定 ssc_ 前缀，表名不来自前端，
   SHOW CREATE TABLE 前再做一次正则校验，避免把标识符拼进语句。 */
async function sscAdminDbSchema(req, res) {
  await sscRequireAdmin(req);
  const tablesMeta = await sscQuery(
    `SELECT TABLE_NAME AS name, TABLE_ROWS AS approx_rows, DATA_LENGTH AS data_length,
            INDEX_LENGTH AS index_length, TABLE_COMMENT AS comment
       FROM information_schema.TABLES
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME REGEXP '^ssc_'
      ORDER BY TABLE_NAME`,
    [db.database]
  );

  const tables = [];
  for (const meta of tablesMeta) {
    if (!/^ssc_[a-z_]+$/.test(meta.name)) continue;
    const columns = await sscQuery(
      `SELECT ORDINAL_POSITION AS cid, COLUMN_NAME AS name, COLUMN_TYPE AS type,
              IS_NULLABLE AS nullable, COLUMN_KEY AS col_key, COLUMN_DEFAULT AS dflt_value,
              COLUMN_COMMENT AS comment
         FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
        ORDER BY ORDINAL_POSITION`,
      [db.database, meta.name]
    );
    const indexRows = await sscQuery(
      `SELECT INDEX_NAME AS name, NON_UNIQUE AS non_unique, SEQ_IN_INDEX AS seq, COLUMN_NAME AS col
         FROM information_schema.STATISTICS
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
        ORDER BY INDEX_NAME, SEQ_IN_INDEX`,
      [db.database, meta.name]
    );
    const indexMap = new Map();
    indexRows.forEach((row) => {
      if (!indexMap.has(row.name)) indexMap.set(row.name, { name: row.name, unique: Number(row.non_unique) === 0, columns: [] });
      indexMap.get(row.name).columns.push(row.col);
    });
    const countRow = await sscOne(`SELECT COUNT(*) AS n FROM \`${meta.name}\``);
    const ddlRow = await sscOne(`SHOW CREATE TABLE \`${meta.name}\``);

    tables.push({
      name: meta.name,
      comment: meta.comment,
      rows: Number(countRow.n),
      size: Number(meta.data_length || 0) + Number(meta.index_length || 0),
      columns: columns.map((c) => ({
        cid: c.cid,
        name: c.name,
        type: c.type,
        pk: c.col_key === 'PRI',
        notnull: c.nullable === 'NO',
        dflt_value: c.dflt_value,
        comment: c.comment
      })),
      indexes: Array.from(indexMap.values()),
      sql: ddlRow ? ddlRow['Create Table'] : ''
    });
  }

  const size = tables.reduce((sum, t) => sum + t.size, 0);
  sscOk(res, {
    file: `MySQL · ${db.database}`,
    engine: 'MySQL 8.0 / InnoDB',
    size,
    updated: new Date().toLocaleString('zh-CN', { hour12: false }),
    tables
  });
}

module.exports = {
  sscStatOverview,
  sscAdminPlaceList, sscAdminPlaceCreate, sscAdminPlaceUpdate, sscAdminPlaceRemove,
  sscAdminCategoryList, sscAdminCategoryCreate, sscAdminCategoryUpdate, sscAdminCategoryRemove,
  sscAdminUserList, sscAdminUserCreate, sscAdminUserUpdate, sscAdminUserRemove,
  sscAdminCommentList, sscAdminCommentUpdate, sscAdminCommentRemove,
  sscAdminDbSchema,
  sscPublicUser
};
