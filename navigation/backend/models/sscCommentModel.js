/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：ssc_comment 表的数据访问（详情页评论、后台审核、仪表盘评分分布）
 */
'use strict';

const { sscQuery, sscOne, sscExec } = require('../config/db');
const { sscStripAll } = require('../utils/sscRow');

async function listByPlace(placeId, size, offset) {
  const totalRow = await sscOne(
    'SELECT COUNT(*) AS n FROM ssc_comment WHERE ssc_place_id = ? AND ssc_status = 1',
    [placeId]
  );
  const rows = await sscQuery(
    `SELECT m.ssc_id, m.ssc_rating, m.ssc_content, m.ssc_created_at,
            u.ssc_nickname AS nickname, u.ssc_avatar_text AS avatar_text
       FROM ssc_comment m
       JOIN ssc_user u ON u.ssc_id = m.ssc_user_id
      WHERE m.ssc_place_id = ? AND m.ssc_status = 1
      ORDER BY m.ssc_created_at DESC
      LIMIT ${size} OFFSET ${offset}`,
    [placeId]
  );
  return { total: Number(totalRow.n), list: sscStripAll(rows) };
}

async function add({ placeId, userId, rating, content }) {
  const result = await sscExec(
    'INSERT INTO ssc_comment (ssc_place_id, ssc_user_id, ssc_rating, ssc_content) VALUES (?, ?, ?, ?)',
    [placeId, userId, rating, content]
  );
  return result.insertId;
}

async function adminList({ keyword, like, status, size, offset }) {
  const params = [];
  let where = '1 = 1';
  if (keyword) {
    where += ' AND (m.ssc_content LIKE ? OR u.ssc_nickname LIKE ? OR p.ssc_title LIKE ?)';
    params.push(like, like, like);
  }
  if (status === 0 || status === 1) {
    where += ' AND m.ssc_status = ?';
    params.push(status);
  }
  const totalRow = await sscOne(
    `SELECT COUNT(*) AS n FROM ssc_comment m
       JOIN ssc_user u ON u.ssc_id = m.ssc_user_id
       JOIN ssc_place p ON p.ssc_id = m.ssc_place_id
      WHERE ${where}`,
    params
  );
  const rows = await sscQuery(
    `SELECT m.ssc_id, m.ssc_place_id, m.ssc_rating, m.ssc_content, m.ssc_status, m.ssc_created_at,
            u.ssc_nickname AS nickname, p.ssc_title AS place_title
       FROM ssc_comment m
       JOIN ssc_user u ON u.ssc_id = m.ssc_user_id
       JOIN ssc_place p ON p.ssc_id = m.ssc_place_id
      WHERE ${where}
      ORDER BY m.ssc_created_at DESC
      LIMIT ${size} OFFSET ${offset}`,
    params
  );
  return { total: Number(totalRow.n), list: sscStripAll(rows) };
}

async function setStatus(id, status) {
  const result = await sscExec('UPDATE ssc_comment SET ssc_status = ? WHERE ssc_id = ?', [status, id]);
  return result.affectedRows;
}

async function remove(id) {
  const result = await sscExec('DELETE FROM ssc_comment WHERE ssc_id = ?', [id]);
  return result.affectedRows;
}

async function removeByPlace(placeId) {
  return sscExec('DELETE FROM ssc_comment WHERE ssc_place_id = ?', [placeId]);
}

async function removeByUser(userId) {
  return sscExec('DELETE FROM ssc_comment WHERE ssc_user_id = ?', [userId]);
}

async function countByUser(userId) {
  const row = await sscOne('SELECT COUNT(*) AS n FROM ssc_comment WHERE ssc_user_id = ?', [userId]);
  return Number(row.n);
}

async function countAll() {
  const row = await sscOne('SELECT COUNT(*) AS n FROM ssc_comment');
  return Number(row.n);
}

async function countByDay(date) {
  const row = await sscOne('SELECT COUNT(*) AS n FROM ssc_comment WHERE DATE(ssc_created_at) = ?', [date]);
  return Number(row.n);
}

/* 评分分布：以「x 星」为键 */
async function ratingDistribution() {
  const rows = await sscQuery(
    `SELECT ssc_rating AS rating, COUNT(*) AS value
       FROM ssc_comment WHERE ssc_status = 1
      GROUP BY ssc_rating ORDER BY ssc_rating DESC`
  );
  return rows.map((r) => ({ name: `${r.rating} 星`, value: Number(r.value) }));
}

/* 仪表盘最新 5 条评论 */
async function latest(limit = 5) {
  const rows = await sscQuery(
    `SELECT m.ssc_content AS content, m.ssc_rating AS rating, m.ssc_created_at AS created_at,
            u.ssc_nickname AS nickname, p.ssc_title AS place_title
       FROM ssc_comment m
       JOIN ssc_user u ON u.ssc_id = m.ssc_user_id
       JOIN ssc_place p ON p.ssc_id = m.ssc_place_id
      WHERE m.ssc_status = 1
      ORDER BY m.ssc_created_at DESC
      LIMIT ${limit}`
  );
  return rows.map((r) => ({
    content: r.content,
    rating: Number(r.rating),
    created_at: r.created_at,
    nickname: r.nickname,
    place_title: r.place_title
  }));
}

module.exports = {
  listByPlace, add, adminList, setStatus, remove, removeByPlace, removeByUser,
  countByUser, countAll, countByDay, ratingDistribution, latest
};
