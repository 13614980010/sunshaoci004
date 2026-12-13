/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：404 与统一错误处理
 * 说明：所有异常最终都转成 { code, msg, data }，前端只需要判断 code 是否为 0。
 */
'use strict';

const { SscApiError } = require('../utils/sscResponse');

function sscNotFound(req, res) {
  res.status(404).json({ code: 404, msg: `接口不存在：${req.method} ${req.originalUrl}`, data: null });
}

function sscErrorHandler(err, req, res, _next) {
  if (err instanceof SscApiError) {
    return res.status(err.status).json({ code: err.code, msg: err.message, data: null });
  }
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ code: 413, msg: '请求体过大', data: null });
  }
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ code: 400, msg: '请求体不是合法的 JSON', data: null });
  }
  if (err && err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ code: 409, msg: '数据重复，请检查唯一字段', data: null });
  }
  console.error('[ssc-error]', req.method, req.originalUrl, err);
  return res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
}

module.exports = { sscNotFound, sscErrorHandler };
