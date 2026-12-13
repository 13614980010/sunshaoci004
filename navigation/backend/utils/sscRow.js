/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：数据库行 → 接口字段的转换
 * 说明：库里字段统一带 ssc_ 前缀（如 ssc_title），对外统一去掉前缀（title），
 *      这样 SQL 层满足命名约定，前端拿到的字段名依然简洁；DECIMAL 列顺带转成数字。
 */
'use strict';

const SSC_STRIP_KEYS = new Set(['ssc_id', 'ssc_title', 'ssc_rating', 'ssc_distance_km']);

function sscStrip(row) {
  if (!row) return row;
  const out = {};
  Object.keys(row).forEach((key) => {
    const plain = key.startsWith('ssc_') ? key.slice(4) : key;
    let value = row[key];
    if (key === 'ssc_rating' || key === 'ssc_distance_km') value = Number(value);
    out[plain] = value;
  });
  return out;
}

function sscStripAll(rows) {
  return (rows || []).map(sscStrip);
}

module.exports = { sscStrip, sscStripAll, SSC_STRIP_KEYS };
