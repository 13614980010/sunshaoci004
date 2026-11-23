/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 功能：图文列表接口，从数据库表 ssc_gallery 读取图文数据并按发布时间倒序返回
 */
const wy_pool = require('../config/db');

const wy_galleryList = async (req, res) => {
  try {
    const [wy_rows] = await wy_pool.query(
      `SELECT id, title, description, img_url, category, create_time
         FROM ssc_gallery
        ORDER BY create_time DESC`
    );

    res.json({
      code: 0,
      msg: '查询成功',
      data: {
        total: wy_rows.length,
        list: wy_rows
      }
    });
  } catch (wy_err) {
    console.error('[图文列表查询失败] ' + wy_err.message);

    res.json({
      code: 1,
      msg: '查询失败：' + wy_err.message,
      data: {
        total: 0,
        list: []
      }
    });
  }
};

module.exports = { wy_galleryList };
