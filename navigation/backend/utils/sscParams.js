/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：入参与分页校验
 * 说明：所有数字型入参先经过 sscInt 收敛到区间内，再进入 SQL，避免字符串拼接带来的问题。
 */
'use strict';

function sscInt(value, fallback, min, max) {
  const n = Number.parseInt(value, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(Math.max(n, min), max);
}

function sscPaging(query, defaultSize = 6) {
  const page = sscInt(query.page, 1, 1, 9999);
  const size = sscInt(query.size, defaultSize, 1, 50);
  return { page, size, offset: (page - 1) * size };
}

/* 关键词：去除首尾空白并截断，LIKE 通配符 % _ 由 sscLike 转义 */
function sscKeyword(value, max = 40) {
  return String(value || '').trim().slice(0, max);
}

function sscLike(keyword) {
  const escaped = String(keyword).replace(/[\\%_]/g, (ch) => `\\${ch}`);
  return `%${escaped}%`;
}

module.exports = { sscInt, sscPaging, sscKeyword, sscLike };
