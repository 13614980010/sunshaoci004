/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：ssc_favorite 表的数据访问
 */
'use strict';

const { sscQuery, sscOne, sscExec } = require('../config/db');
const { sscStripAll } = require('../utils/sscRow');

async function listByUser(userId, size, offset) {
  const totalRow = await sscOne('SELECT COUNT(*) AS n FROM ssc_favorite WHERE ssc_user_id = ?', [userId]);
  const rows = await sscQuery(
    `SELECT f.ssc_id AS favorite_id, f.ssc_created_at AS favorite_at,
            p.ssc_id, p.ssc_title, p.ssc_cover, p.ssc_district, p.ssc_rating,
            p.ssc_distance_km, p.ssc_duration_min, p.ssc_summary, c.ssc_name AS category_name
       FROM ssc_favorite f
       JOIN ssc_place p ON p.ssc_id = f.ssc_place_id
       JOIN ssc_category c ON c.ssc_id = p.ssc_category_id
      WHERE f.ssc_user_id = ?
      ORDER BY f.ssc_created_at DESC
      LIMIT ${size} OFFSET ${offset}`,
    [userId]
  );
  return { total: Number(totalRow.n), list: sscStripAll(rows) };
}

async function findOne(userId, placeId) {
  const row = await sscOne(
    'SELECT ssc_id FROM ssc_favorite WHERE ssc_user_id = ? AND ssc_place_id = ?',
    [userId, placeId]
  );
  return row ? Number(row.ssc_id) : 0;
}

async function add(userId, placeId) {
  const result = await sscExec(
    'INSERT INTO ssc_favorite (ssc_user_id, ssc_place_id) VALUES (?, ?)',
    [userId, placeId]
  );
  return result.insertId;
}

async function removeById(id) {
  return sscExec('DELETE FROM ssc_favorite WHERE ssc_id = ?', [id]);
}

async function removeByPlace(placeId) {
  return sscExec('DELETE FROM ssc_favorite WHERE ssc_place_id = ?', [placeId]);
}

async function removeByUser(userId) {
  return sscExec('DELETE FROM ssc_favorite WHERE ssc_user_id = ?', [userId]);
}

async function countByUser(userId) {
  const row = await sscOne('SELECT COUNT(*) AS n FROM ssc_favorite WHERE ssc_user_id = ?', [userId]);
  return Number(row.n);
}

async function countAll() {
  const row = await sscOne('SELECT COUNT(*) AS n FROM ssc_favorite');
  return Number(row.n);
}

/* 近 7 天每天新增收藏数，用于仪表盘折线图 */
async function countByDay(date) {
  const row = await sscOne('SELECT COUNT(*) AS n FROM ssc_favorite WHERE DATE(ssc_created_at) = ?', [date]);
  return Number(row.n);
}

module.exports = {
  listByUser, findOne, add, removeById, removeByPlace, removeByUser, countByUser, countAll, countByDay
};
