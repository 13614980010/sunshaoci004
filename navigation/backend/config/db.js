/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：MySQL 连接池与查询封装（models 层唯一的数据访问出口）
 * 说明：dateStrings 让 DATETIME 以 'YYYY-MM-DD HH:mm:ss' 字符串返回，前端格式化逻辑无需改动；
 *      所有 SQL 均使用 ? 占位符，分页的 LIMIT/OFFSET 由 sscInt 校验为整数后拼接，不存在注入面。
 */
'use strict';

const mysql = require('mysql2/promise');
const { db } = require('./env');

const sscPool = mysql.createPool({
  host: db.host,
  port: db.port,
  user: db.user,
  password: db.password,
  database: db.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4_general_ci',
  dateStrings: true,
  multipleStatements: false
});

/* 查询多行 */
async function sscQuery(sql, params = []) {
  const [rows] = await sscPool.execute(sql, params);
  return rows;
}

/* 查询单行，没有则返回 null */
async function sscOne(sql, params = []) {
  const rows = await sscQuery(sql, params);
  return rows.length ? rows[0] : null;
}

/* 写入：返回 { insertId, affectedRows } */
async function sscExec(sql, params = []) {
  const [result] = await sscPool.execute(sql, params);
  return result;
}

/* 启动时 ping 一次，便于把「数据库没启动」这类错误在控制台说清楚 */
async function sscPing() {
  const conn = await sscPool.getConnection();
  try {
    await conn.ping();
    const [rows] = await conn.query('SELECT DATABASE() AS db, VERSION() AS version');
    return rows[0];
  } finally {
    conn.release();
  }
}

module.exports = { sscPool, sscQuery, sscOne, sscExec, sscPing };
