/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：ssc_place 表的数据访问（前台列表/详情/搜索/推荐，后台增删改查，AI 候选池）
 * 说明：排序字段用白名单映射，不接收前端传入的 SQL 片段；分页数字已校验为整数。
 */
'use strict';

const { sscQuery, sscOne, sscExec } = require('../config/db');
const { sscStrip, sscStripAll } = require('../utils/sscRow');
const { SscApiError } = require('../utils/sscResponse');

const SSC_SORT_MAP = {
  recommend: 'p.ssc_featured DESC, p.ssc_rating DESC, p.ssc_views DESC',
  rating: 'p.ssc_rating DESC, p.ssc_views DESC',
  distance: 'p.ssc_distance_km ASC, p.ssc_rating DESC',
  newest: 'p.ssc_created_at DESC'
};

/* 前台列表：分类 + 关键词 + 排序 + 分页 */
async function list({ categoryId, keyword, like, sort, size, offset }) {
  const order = SSC_SORT_MAP[sort] || SSC_SORT_MAP.recommend;
  const params = [];
  const where = ['p.ssc_status = 1'];
  if (categoryId) {
    where.push('p.ssc_category_id = ?');
    params.push(categoryId);
  }
  if (keyword) {
    where.push('(p.ssc_title LIKE ? OR p.ssc_subtitle LIKE ? OR p.ssc_tags LIKE ? OR p.ssc_summary LIKE ?)');
    params.push(like, like, like, like);
  }
  const clause = where.join(' AND ');
  const totalRow = await sscOne(`SELECT COUNT(*) AS n FROM ssc_place p WHERE ${clause}`, params);
  const rows = await sscQuery(
    `SELECT p.ssc_id, p.ssc_title, p.ssc_subtitle, p.ssc_category_id, p.ssc_cover, p.ssc_district,
            p.ssc_address, p.ssc_distance_km, p.ssc_duration_min, p.ssc_rating, p.ssc_price_level,
            p.ssc_tags, p.ssc_summary, p.ssc_views, p.ssc_featured,
            c.ssc_name AS category_name, c.ssc_slug AS category_slug,
            (SELECT COUNT(*) FROM ssc_comment m WHERE m.ssc_place_id = p.ssc_id AND m.ssc_status = 1) AS comment_count
       FROM ssc_place p
       JOIN ssc_category c ON c.ssc_id = p.ssc_category_id
      WHERE ${clause}
      ORDER BY ${order}
      LIMIT ${size} OFFSET ${offset}`,
    params
  );
  return { total: Number(totalRow.n), list: sscStripAll(rows) };
}

/* 详情：主表 + 分类信息 */
async function findDetail(id) {
  const row = await sscOne(
    `SELECT p.*, c.ssc_name AS category_name, c.ssc_slug AS category_slug, c.ssc_icon AS category_icon
       FROM ssc_place p
       JOIN ssc_category c ON c.ssc_id = p.ssc_category_id
      WHERE p.ssc_id = ?`,
    [id]
  );
  return row ? sscStrip(row) : null;
}

async function incrementViews(id) {
  return sscExec('UPDATE ssc_place SET ssc_views = ssc_views + 1 WHERE ssc_id = ?', [id]);
}

/* 详情页相关推荐：同分类优先，其次推荐位，最多 3 条 */
async function findRelated(id, categoryId) {
  const rows = await sscQuery(
    `SELECT p.ssc_id, p.ssc_title, p.ssc_cover, p.ssc_district, p.ssc_rating, p.ssc_distance_km,
            c.ssc_name AS category_name
       FROM ssc_place p
       JOIN ssc_category c ON c.ssc_id = p.ssc_category_id
      WHERE p.ssc_status = 1 AND p.ssc_id <> ?
        AND (p.ssc_category_id = ? OR p.ssc_featured = 1)
      ORDER BY p.ssc_category_id = ? DESC, p.ssc_rating DESC
      LIMIT 3`,
    [id, categoryId, categoryId]
  );
  return sscStripAll(rows);
}

/* 搜索：标题命中优先 */
async function search({ keyword, like, prefixLike, size, offset }) {
  const params = [like, like, like, like, like];
  const totalRow = await sscOne(
    `SELECT COUNT(*) AS n FROM ssc_place p
      WHERE p.ssc_status = 1
        AND (p.ssc_title LIKE ? OR p.ssc_subtitle LIKE ? OR p.ssc_summary LIKE ? OR p.ssc_tags LIKE ? OR p.ssc_district LIKE ?)`,
    params
  );
  const rows = await sscQuery(
    `SELECT p.ssc_id, p.ssc_title, p.ssc_subtitle, p.ssc_cover, p.ssc_district, p.ssc_rating,
            p.ssc_distance_km, p.ssc_duration_min, p.ssc_tags, p.ssc_summary, c.ssc_name AS category_name
       FROM ssc_place p
       JOIN ssc_category c ON c.ssc_id = p.ssc_category_id
      WHERE p.ssc_status = 1
        AND (p.ssc_title LIKE ? OR p.ssc_subtitle LIKE ? OR p.ssc_summary LIKE ? OR p.ssc_tags LIKE ? OR p.ssc_district LIKE ?)
      ORDER BY (p.ssc_title LIKE ?) DESC, p.ssc_rating DESC
      LIMIT ${size} OFFSET ${offset}`,
    [...params, prefixLike]
  );
  return { total: Number(totalRow.n), list: sscStripAll(rows) };
}

/* 首页推荐位 */
async function findFeatured(excludeId, limit) {
  const rows = await sscQuery(
    `SELECT p.ssc_id, p.ssc_title, p.ssc_subtitle, p.ssc_cover, p.ssc_rating, p.ssc_distance_km,
            p.ssc_tags, p.ssc_summary, c.ssc_name AS category_name
       FROM ssc_place p
       JOIN ssc_category c ON c.ssc_id = p.ssc_category_id
      WHERE p.ssc_status = 1 AND p.ssc_featured = 1 AND p.ssc_id <> ?
      ORDER BY p.ssc_rating DESC
      LIMIT ${limit}`,
    [excludeId]
  );
  return sscStripAll(rows);
}

/* AI 行程的候选池 */
async function findCandidates() {
  const rows = await sscQuery(
    `SELECT p.ssc_id, p.ssc_title, p.ssc_summary, p.ssc_tags, p.ssc_distance_km, p.ssc_duration_min,
            p.ssc_rating, c.ssc_slug AS category_slug, c.ssc_name AS category_name
       FROM ssc_place p
       JOIN ssc_category c ON c.ssc_id = p.ssc_category_id
      WHERE p.ssc_status = 1
      ORDER BY p.ssc_featured DESC, p.ssc_rating DESC, p.ssc_distance_km ASC`
  );
  return sscStripAll(rows);
}

/* 后台列表 */
async function adminList({ keyword, like, categoryId, size, offset }) {
  const params = [];
  let where = '1 = 1';
  if (keyword) {
    where += ' AND (p.ssc_title LIKE ? OR p.ssc_address LIKE ? OR p.ssc_tags LIKE ?)';
    params.push(like, like, like);
  }
  if (categoryId) {
    where += ' AND p.ssc_category_id = ?';
    params.push(categoryId);
  }
  const totalRow = await sscOne(`SELECT COUNT(*) AS n FROM ssc_place p WHERE ${where}`, params);
  const rows = await sscQuery(
    `SELECT p.*, c.ssc_name AS category_name
       FROM ssc_place p
       JOIN ssc_category c ON c.ssc_id = p.ssc_category_id
      WHERE ${where}
      ORDER BY p.ssc_updated_at DESC
      LIMIT ${size} OFFSET ${offset}`,
    params
  );
  return { total: Number(totalRow.n), list: sscStripAll(rows) };
}

async function create(f) {
  const result = await sscExec(
    `INSERT INTO ssc_place
       (ssc_title, ssc_subtitle, ssc_category_id, ssc_cover, ssc_district, ssc_address, ssc_distance_km,
        ssc_duration_min, ssc_rating, ssc_price_level, ssc_tags, ssc_summary, ssc_content, ssc_tips,
        ssc_open_hours, ssc_featured, ssc_status, ssc_views)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
    [f.title, f.subtitle, f.categoryId, f.cover, f.district, f.address, f.distanceKm, f.durationMin,
      f.rating, f.priceLevel, f.tags, f.summary, f.content, f.tips, f.openHours, f.featured, f.status]
  );
  return result.insertId;
}

async function update(id, f) {
  const result = await sscExec(
    `UPDATE ssc_place
        SET ssc_title = ?, ssc_subtitle = ?, ssc_category_id = ?, ssc_cover = ?, ssc_district = ?,
            ssc_address = ?, ssc_distance_km = ?, ssc_duration_min = ?, ssc_rating = ?, ssc_price_level = ?,
            ssc_tags = ?, ssc_summary = ?, ssc_content = ?, ssc_tips = ?, ssc_open_hours = ?,
            ssc_featured = ?, ssc_status = ?
      WHERE ssc_id = ?`,
    [f.title, f.subtitle, f.categoryId, f.cover, f.district, f.address, f.distanceKm, f.durationMin,
      f.rating, f.priceLevel, f.tags, f.summary, f.content, f.tips, f.openHours, f.featured, f.status, id]
  );
  return result.affectedRows;
}

async function remove(id) {
  const result = await sscExec('DELETE FROM ssc_place WHERE ssc_id = ?', [id]);
  return result.affectedRows;
}

async function exists(id) {
  const row = await sscOne('SELECT 1 AS ok FROM ssc_place WHERE ssc_id = ?', [id]);
  return Boolean(row);
}

async function countActive() {
  const row = await sscOne('SELECT COUNT(*) AS n FROM ssc_place WHERE ssc_status = 1');
  return Number(row.n);
}

async function sumViews() {
  const row = await sscOne('SELECT IFNULL(SUM(ssc_views), 0) AS n FROM ssc_place');
  return Number(row.n);
}

/* 后台统计：分类地点数、浏览量 Top5 */
async function statByCategory() {
  const rows = await sscQuery(
    `SELECT c.ssc_name AS name, COUNT(p.ssc_id) AS value
       FROM ssc_category c
       LEFT JOIN ssc_place p ON p.ssc_category_id = c.ssc_id AND p.ssc_status = 1
      GROUP BY c.ssc_id, c.ssc_name, c.ssc_sort_no
      ORDER BY c.ssc_sort_no`
  );
  return rows.map((r) => ({ name: r.name, value: Number(r.value) }));
}

async function statTopViews(limit = 5) {
  const rows = await sscQuery(
    `SELECT ssc_title AS title, ssc_views AS views, ssc_rating AS rating
       FROM ssc_place WHERE ssc_status = 1 ORDER BY ssc_views DESC LIMIT ${limit}`
  );
  return rows.map((r) => ({ title: r.title, views: Number(r.views), rating: Number(r.rating) }));
}

/* 新增/修改时的必填校验 */
async function assertPayload(payload, categoryModel) {
  if (!payload.title) throw new SscApiError(400, '标题不能为空');
  if (!payload.categoryId) throw new SscApiError(400, '请选择分类');
  if (!payload.cover) throw new SscApiError(400, '请填写封面图路径');
  if (!(await categoryModel.findById(payload.categoryId))) {
    throw new SscApiError(400, '分类不存在');
  }
  return payload;
}

module.exports = {
  list, findDetail, incrementViews, findRelated, search, findFeatured, findCandidates,
  adminList, create, update, remove, exists, countActive, sumViews, statByCategory, statTopViews,
  assertPayload
};
