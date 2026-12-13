/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：Express 应用入口 —— 中间件、路由挂载、静态资源托管、启动自检
 * 说明：express.static 托管 frontend/；cors 开放全部跨域（仅课程作业使用）；
 *      端口固定 8806（学号 24001010806 的后三位 806 前加 8）。
 */
'use strict';

const path = require('node:path');
const os = require('node:os');
const express = require('express');
const cors = require('cors');

const { port, frontendDir, db } = require('./config/env');
const { sscPing } = require('./config/db');
const sscSessionModel = require('./models/sscSessionModel');
const { sscHasLlmKey, sscModelName } = require('./services/sscAiService');
const { sscNotFound, sscErrorHandler } = require('./middleware/sscError');
const { sscOk } = require('./utils/sscResponse');
const sscPublicRoutes = require('./routes/sscPublicRoutes');
const sscAdminRoutes = require('./routes/sscAdminRoutes');

const sscApp = express();

/* 课程作业：开放全部跨域 */
sscApp.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'] }));
sscApp.use(express.json({ limit: '1mb' }));
sscApp.use(express.urlencoded({ extended: false }));

/* 接口访问日志 */
sscApp.use('/api', (req, res, next) => {
  const started = Date.now();
  res.on('finish', () => {
    console.log(`[api] ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - started}ms`);
  });
  next();
});

/* 健康检查：前端启动时会请求它判断后端是否在线 */
sscApp.get('/api/health', (req, res) => {
  sscOk(res, {
    status: 'ok',
    time: new Date().toLocaleString('zh-CN', { hour12: false }),
    db: `MySQL · ${db.database}`,
    llm: sscHasLlmKey() ? `configured (${sscModelName})` : 'local-fallback'
  });
});

/* 业务路由 */
sscApp.use('/api', sscPublicRoutes);
sscApp.use('/api/admin', sscAdminRoutes);

/* 静态资源：frontend/ 目录 */
sscApp.use(express.static(frontendDir, {
  extensions: ['html'],
  maxAge: '1h',
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
  }
}));

/* 根路径兜底到首页 */
sscApp.get('/', (req, res) => res.sendFile(path.join(frontendDir, 'index.html')));

/* 404 与统一错误处理 */
sscApp.use(sscNotFound);
sscApp.use(sscErrorHandler);

/* 局域网地址：手机与电脑同一 WiFi 时访问；排除虚拟网卡 */
function sscLanAddresses() {
  const skip = /vmware|vmnet|virtualbox|hyper-v|vethernet|docker|loopback|bluetooth|tap/i;
  const list = [];
  Object.entries(os.networkInterfaces()).forEach(([name, items]) => {
    if (skip.test(name)) return;
    (items || []).forEach((item) => {
      if (item.family === 'IPv4' && !item.internal) list.push(item.address);
    });
  });
  return list;
}

sscApp.listen(port, async () => {
  console.log('');
  console.log(`漫行 City Guide 后端已启动：http://localhost:${port}`);
  console.log(`  前台首页：http://localhost:${port}/index.html`);
  console.log(`  后台入口：http://localhost:${port}/admin/index.html`);
  console.log(`  数据库结构：http://localhost:${port}/admin/db.html`);

  const lan = sscLanAddresses();
  if (lan.length) {
    lan.forEach((ip) => console.log(`  手机访问（同一 WiFi）：http://${ip}:${port}`));
  }

  try {
    const info = await sscPing();
    await sscSessionModel.clearExpired();
    console.log(`  数据库连接成功：${info.db} · MySQL ${info.version}`);
  } catch (err) {
    console.error('  [警告] 数据库连接失败：', err.message);
    console.error('         请确认 MySQL 已启动，且 backend/.env 中的 DB_USER / DB_PASSWORD 正确。');
    console.error('         首次使用请依次执行 backend/ssc_schema.sql 与 backend/ssc_seed.sql。');
  }

  console.log(`  AI 行程：${sscHasLlmKey() ? `已配置大模型（${sscModelName}）` : '未配置密钥，使用本地推荐引擎'}`);
  console.log('');
});

module.exports = sscApp;
