/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：统一响应格式与错误类型
 * 说明：全站返回 { code, msg, data }，code=0 成功；分页统一 { total, page, size, hasMore, list }。
 */
'use strict';

/* 业务异常：带 HTTP 状态码，最终由错误中间件转成 { code, msg, data } */
class SscApiError extends Error {
  constructor(status, msg, code) {
    super(msg);
    this.status = status;
    this.code = code === undefined ? status : code;
  }
}

/* 成功响应 */
function sscOk(res, data = null, msg = 'ok') {
  return res.json({ code: 0, msg, data });
}

/* 分页响应 */
function sscPage(res, { total, page, size, list }, msg = 'ok') {
  return res.json({
    code: 0,
    msg,
    data: { total, page, size, hasMore: (page - 1) * size + list.length < total, list }
  });
}

/* 把 async 控制器里的异常转交给错误中间件（Express 4 不会自动捕获 Promise 异常） */
function sscAsync(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

module.exports = { SscApiError, sscOk, sscPage, sscAsync };
