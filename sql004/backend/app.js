/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 功能：Express 应用装配：跨域、JSON 解析、/api 路由、frontend 静态资源托管
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
const wy_apiRouter = require('./routes/index');

const wy_app = express();

// 课程作业：开放全部跨域
wy_app.use(cors());
wy_app.use(express.json({ limit: '15mb' }));
wy_app.use(express.urlencoded({ extended: true }));

// 接口统一以 /api 为前缀
wy_app.use('/api', wy_apiRouter);

// 托管 frontend 静态资源
wy_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 未匹配到的 /api 请求返回统一 JSON
wy_app.use('/api', (req, res) => {
  res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

module.exports = wy_app;
