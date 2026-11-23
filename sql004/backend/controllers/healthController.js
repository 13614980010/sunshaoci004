/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 功能：健康检查接口，用于确认服务已启动、前后端连通
 */
const wy_healthCheck = (req, res) => {
  res.json({
    code: 0,
    msg: '服务运行正常',
    data: {
      status: 'up',
      time: new Date().toISOString()
    }
  });
};

module.exports = { wy_healthCheck };
