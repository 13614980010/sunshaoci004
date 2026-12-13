/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：ssc_user 表的数据访问（登录、注册、后台用户管理共用）
 */
'use strict';

const { sscQuery, sscOne, sscExec } = require('../config/db');
const { sscStrip, sscStripAll } = require('../utils/sscRow');

async function findByUsername(username) {
  const row = await sscOne('SELECT * FROM ssc_user WHERE ssc_username = ?', [username]);
  return row ? sscStrip(row) : null;
}

async function findById(id) {
  const row = await sscOne('SELECT * FROM ssc_user WHERE ssc_id = ?', [id]);
  return row ? sscStrip(row) : null;
}

async function create({ username, passwordHash, salt, nickname, phone, email, role }) {
  const result = await sscExec(
    `INSERT INTO ssc_user
       (ssc_username, ssc_password_hash, ssc_salt, ssc_nickname, ssc_phone, ssc_email, ssc_avatar_text, ssc_role, ssc_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
    [username, passwordHash, salt, nickname, phone, email, nickname.slice(0, 1), role]
  );
  return result.insertId;
}

async function updateProfile(id, { nickname, phone, email, role, status }) {
  const result = await sscExec(
    'UPDATE ssc_user SET ssc_nickname = ?, ssc_phone = ?, ssc_email = ?, ssc_role = ?, ssc_status = ? WHERE ssc_id = ?',
    [nickname, phone, email, role, status, id]
  );
  return result.affectedRows;
}

async function updatePassword(id, passwordHash, salt) {
  const result = await sscExec(
    'UPDATE ssc_user SET ssc_password_hash = ?, ssc_salt = ? WHERE ssc_id = ?',
    [passwordHash, salt, id]
  );
  return result.affectedRows;
}

async function touchLogin(id) {
  return sscExec('UPDATE ssc_user SET ssc_last_login_at = NOW() WHERE ssc_id = ?', [id]);
}

async function remove(id) {
  const result = await sscExec('DELETE FROM ssc_user WHERE ssc_id = ?', [id]);
  return result.affectedRows;
}

async function countAll() {
  const row = await sscOne('SELECT COUNT(*) AS n FROM ssc_user');
  return Number(row.n);
}

/* 后台列表：关键词作用于用户名、昵称、手机、邮箱；附带收藏数与评论数 */
async function adminList({ keyword, like, size, offset }) {
  const params = [];
  let where = '1 = 1';
  if (keyword) {
    where = '(u.ssc_username LIKE ? OR u.ssc_nickname LIKE ? OR u.ssc_phone LIKE ? OR u.ssc_email LIKE ?)';
    params.push(like, like, like, like);
  }
  const totalRow = await sscOne(`SELECT COUNT(*) AS n FROM ssc_user u WHERE ${where}`, params);
  const rows = await sscQuery(
    `SELECT u.ssc_id, u.ssc_username, u.ssc_nickname, u.ssc_phone, u.ssc_email, u.ssc_avatar_text,
            u.ssc_role, u.ssc_status, u.ssc_created_at, u.ssc_last_login_at,
            (SELECT COUNT(*) FROM ssc_favorite f WHERE f.ssc_user_id = u.ssc_id) AS favorite_count,
            (SELECT COUNT(*) FROM ssc_comment m WHERE m.ssc_user_id = u.ssc_id) AS comment_count
       FROM ssc_user u
      WHERE ${where}
      ORDER BY u.ssc_id ASC
      LIMIT ${size} OFFSET ${offset}`,
    params
  );
  return { total: Number(totalRow.n), list: sscStripAll(rows) };
}

module.exports = {
  findByUsername, findById, create, updateProfile, updatePassword, touchLogin, remove, countAll, adminList
};
