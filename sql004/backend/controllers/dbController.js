/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 功能：数据库连接测试，按前端提交的用户名/密码尝试连接 MySQL，返回成功或失败信息
 */
const mysql = require('mysql2/promise');

const wy_dbConnect = async (req, res) => {
  const { username, password } = req.body || {};

  if (!username) {
    return res.json({ code: 1, msg: '用户名不能为空', data: null });
  }

  const wy_startAt = Date.now();
  let wy_conn = null;

  try {
    wy_conn = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT) || 3306,
      user: username,
      password: password || '',
      connectTimeout: 5000
    });

    const [wy_rows] = await wy_conn.query('SELECT VERSION() AS version, DATABASE() AS dbName');
    const wy_cost = Date.now() - wy_startAt;

    console.log(`[数据库连接成功] 用户：${username}，耗时：${wy_cost}ms`);

    res.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        user: username,
        version: wy_rows[0].version,
        database: wy_rows[0].dbName,
        cost: wy_cost
      }
    });
  } catch (wy_err) {
    console.error(`[数据库连接失败] 用户：${username}，原因：${wy_err.message}`);

    res.json({
      code: 1,
      msg: '数据库连接失败：' + wy_err.message,
      data: {
        user: username,
        cost: Date.now() - wy_startAt
      }
    });
  } finally {
    if (wy_conn) {
      await wy_conn.end().catch(() => {});
    }
  }
};

module.exports = { wy_dbConnect };
