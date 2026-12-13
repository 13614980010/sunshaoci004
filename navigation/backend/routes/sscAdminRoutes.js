/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：后台接口路由（挂载于 /api/admin），全部要求管理员身份
 * 说明：控制器内部已逐个校验管理员身份，路由表保持与接口文档一一对应。
 */
'use strict';

const express = require('express');
const admin = require('../controllers/sscAdminController');
const { sscAsync } = require('../utils/sscResponse');

const router = express.Router();

/* 仪表盘 */
router.get('/stat/overview', sscAsync(admin.sscStatOverview));

/* 地点 */
router.get('/place/list', sscAsync(admin.sscAdminPlaceList));
router.post('/place', sscAsync(admin.sscAdminPlaceCreate));
router.put('/place/:id', sscAsync(admin.sscAdminPlaceUpdate));
router.delete('/place/:id', sscAsync(admin.sscAdminPlaceRemove));

/* 分类 */
router.get('/category/list', sscAsync(admin.sscAdminCategoryList));
router.post('/category', sscAsync(admin.sscAdminCategoryCreate));
router.put('/category/:id', sscAsync(admin.sscAdminCategoryUpdate));
router.delete('/category/:id', sscAsync(admin.sscAdminCategoryRemove));

/* 用户 */
router.get('/user/list', sscAsync(admin.sscAdminUserList));
router.post('/user', sscAsync(admin.sscAdminUserCreate));
router.put('/user/:id', sscAsync(admin.sscAdminUserUpdate));
router.delete('/user/:id', sscAsync(admin.sscAdminUserRemove));

/* 评论 */
router.get('/comment/list', sscAsync(admin.sscAdminCommentList));
router.put('/comment/:id', sscAsync(admin.sscAdminCommentUpdate));
router.delete('/comment/:id', sscAsync(admin.sscAdminCommentRemove));

/* 数据库结构（只读） */
router.get('/db/schema', sscAsync(admin.sscAdminDbSchema));

module.exports = router;
