/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：ssc_plan 表的数据访问（AI 生成的行程落库）
 */
'use strict';

const { sscQuery, sscExec } = require('../config/db');
const { sscStripAll } = require('../utils/sscRow');

async function add({ userId, title, days, preference, party, content, source }) {
  const result = await sscExec(
    `INSERT INTO ssc_plan
       (ssc_user_id, ssc_title, ssc_days, ssc_preference, ssc_party, ssc_content, ssc_source)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [userId, title, days, preference, party, content, source]
  );
  return result.insertId;
}

async function listByUser(userId, limit = 10) {
  const rows = await sscQuery(
    `SELECT ssc_id, ssc_title, ssc_days, ssc_preference, ssc_party, ssc_source, ssc_created_at
       FROM ssc_plan WHERE ssc_user_id = ?
      ORDER BY ssc_id DESC LIMIT ${limit}`,
    [userId]
  );
  return sscStripAll(rows);
}

async function countByUser(userId) {
  const rows = await sscQuery('SELECT COUNT(*) AS n FROM ssc_plan WHERE ssc_user_id = ?', [userId]);
  return Number(rows[0].n);
}

module.exports = { add, listByUser, countByUser };
