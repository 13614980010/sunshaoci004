/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：前台接口路由（挂载于 /api），只做「路径 → 控制器」映射
 */
'use strict';

const express = require('express');
const ctrl = require('../controllers/sscPublicController');
const interaction = require('../controllers/sscInteractionController');
const plan = require('../controllers/sscPlanController');
const auth = require('../controllers/sscAuthController');
const { sscAsync } = require('../utils/sscResponse');

const router = express.Router();

/* 公共 */
router.get('/category/list', sscAsync(ctrl.sscCategoryList));
router.get('/place/list', sscAsync(ctrl.sscPlaceList));
router.get('/place/detail', sscAsync(ctrl.sscPlaceDetail));
router.get('/place/search', sscAsync(ctrl.sscPlaceSearch));
router.get('/place/recommend', sscAsync(ctrl.sscPlaceRecommend));
router.get('/captcha', ctrl.sscCaptcha);

/* 账号 */
router.post('/user/register', sscAsync(auth.sscRegister));
router.post('/user/login', sscAsync(auth.sscLogin));
router.post('/user/logout', sscAsync(auth.sscLogout));
router.get('/user/profile', sscAsync(auth.sscProfile));

/* 收藏与评论 */
router.get('/favorite/list', sscAsync(interaction.sscFavoriteList));
router.post('/favorite/toggle', sscAsync(interaction.sscFavoriteToggle));
router.get('/comment/list', sscAsync(ctrl.sscCommentList));
router.post('/comment/add', sscAsync(interaction.sscCommentAdd));

/* AI 行程 */
router.post('/ai/plan', sscAsync(plan.sscAiPlan));
router.get('/plan/list', sscAsync(plan.sscPlanList));

module.exports = router;
