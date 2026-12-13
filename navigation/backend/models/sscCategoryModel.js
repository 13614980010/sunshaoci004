/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：ssc_category 表的数据访问
 */
'use strict';

const { sscQuery, sscOne, sscExec } = require('../config/db');
const { sscStrip, sscStripAll } = require('../utils/sscRow');

/* 前台：全部分类 + 每个分类下的上架地点数 */
async function listWithCount() {
  const rows = await sscQuery(
    `SELECT c.ssc_id, c.ssc_name, c.ssc_slug, c.ssc_icon, c.ssc_color, c.ssc_summary, c.ssc_sort_no,
            (SELECT COUNT(*) FROM ssc_place p WHERE p.ssc_category_id = c.ssc_id AND p.ssc_status = 1) AS place_count
       FROM ssc_category c
      ORDER BY c.ssc_sort_no ASC`
  );
  return sscStripAll(rows);
}

async function findById(id) {
  const row = await sscOne('SELECT * FROM ssc_category WHERE ssc_id = ?', [id]);
  return row ? sscStrip(row) : null;
}

async function countAll() {
  const row = await sscOne('SELECT COUNT(*) AS n FROM ssc_category');
  return Number(row.n);
}

async function countPlaces(categoryId) {
  const row = await sscOne('SELECT COUNT(*) AS n FROM ssc_place WHERE ssc_category_id = ?', [categoryId]);
  return Number(row.n);
}

async function create({ name, slug, icon, color, summary, sortNo }) {
  const result = await sscExec(
    `INSERT INTO ssc_category (ssc_name, ssc_slug, ssc_icon, ssc_color, ssc_summary, ssc_sort_no)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [name, slug, icon, color, summary, sortNo]
  );
  return result.insertId;
}

async function update(id, { name, slug, icon, color, summary, sortNo }) {
  const result = await sscExec(
    `UPDATE ssc_category
        SET ssc_name = ?, ssc_slug = ?, ssc_icon = ?, ssc_color = ?, ssc_summary = ?, ssc_sort_no = ?
      WHERE ssc_id = ?`,
    [name, slug, icon, color, summary, sortNo, id]
  );
  return result.affectedRows;
}

async function remove(id) {
  const result = await sscExec('DELETE FROM ssc_category WHERE ssc_id = ?', [id]);
  return result.affectedRows;
}

async function adminList({ keyword, like, size, offset }) {
  const params = [];
  let where = '1 = 1';
  if (keyword) {
    where = '(c.ssc_name LIKE ? OR c.ssc_slug LIKE ? OR c.ssc_summary LIKE ?)';
    params.push(like, like, like);
  }
  const totalRow = await sscOne(`SELECT COUNT(*) AS n FROM ssc_category c WHERE ${where}`, params);
  const rows = await sscQuery(
    `SELECT c.*, (SELECT COUNT(*) FROM ssc_place p WHERE p.ssc_category_id = c.ssc_id) AS place_count
       FROM ssc_category c
      WHERE ${where}
      ORDER BY c.ssc_sort_no ASC
      LIMIT ${size} OFFSET ${offset}`,
    params
  );
  return { total: Number(totalRow.n), list: sscStripAll(rows) };
}

module.exports = {
  listWithCount, findById, countAll, countPlaces, create, update, remove, adminList
};
