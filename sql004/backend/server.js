/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 功能：服务启动入口，端口固定 8806
 */
require('dotenv').config();
const wy_app = require('./app');

const WY_PORT = 8806;

wy_app.listen(WY_PORT, () => {
  console.log(`服务已启动：http://localhost:${WY_PORT}`);
  console.log(`前端首页：http://localhost:${WY_PORT}/index.html`);
  console.log(`健康检查：http://localhost:${WY_PORT}/api/health`);
});
