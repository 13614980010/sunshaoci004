/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：ssc_session 表的数据访问
 * 说明：token 为 24 字节随机 hex，有效期 7 天；校验时把过期判断交给 MySQL 的 NOW()。
 */
'use strict';

const { sscQuery, sscOne, sscExec } = require('../config/db');
const { sscStrip } = require('../utils/sscRow');

/* 用 token 换出用户；会话过期或账号停用都返回 null */
async function findValidUser(token) {
  const row = await sscOne(
    `SELECT u.*, s.ssc_expires_at
       FROM ssc_session s
       JOIN ssc_user u ON u.ssc_id = s.ssc_user_id
      WHERE s.ssc_token = ? AND s.ssc_expires_at > NOW() AND u.ssc_status = 1`,
    [token]
  );
  return row ? sscStrip(row) : null;
}

async function create(token, userId, expiresAt) {
  return sscExec(
    'INSERT INTO ssc_session (ssc_token, ssc_user_id, ssc_expires_at) VALUES (?, ?, ?)',
    [token, userId, expiresAt]
  );
}

async function removeByToken(token) {
  return sscExec('DELETE FROM ssc_session WHERE ssc_token = ?', [token]);
}

async function removeByUser(userId) {
  return sscExec('DELETE FROM ssc_session WHERE ssc_user_id = ?', [userId]);
}

/* 清理过期会话，启动时执行一次 */
async function clearExpired() {
  return sscExec('DELETE FROM ssc_session WHERE ssc_expires_at <= NOW()');
}

async function countValid() {
  const row = await sscOne('SELECT COUNT(*) AS n FROM ssc_session WHERE ssc_expires_at > NOW()');
  return Number(row.n);
}

module.exports = { findValidUser, create, removeByToken, removeByUser, clearExpired, countValid, sscQuery };
