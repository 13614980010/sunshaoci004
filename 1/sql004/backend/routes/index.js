/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 功能：接口路由入口，统一挂载在 /api 前缀下
 */
const express = require('express');
const { wy_healthCheck } = require('../controllers/healthController');
const { wy_dbConnect } = require('../controllers/dbController');
const { wy_newsList } = require('../controllers/newsController');
const { wy_galleryList } = require('../controllers/galleryController');
const { wy_chatCompletion } = require('../controllers/chatController');
const { wy_asrTranscribe } = require('../controllers/asrController');
const { wy_kbUpload, wy_kbDocs, wy_kbDelete, wy_kbAsk } = require('../controllers/kbController');
const { wy_visionRecognize } = require('../controllers/visionController');

const wy_router = express.Router();

wy_router.get('/health', wy_healthCheck);
wy_router.post('/db/connect', wy_dbConnect);
wy_router.get('/news', wy_newsList);
wy_router.get('/gallery', wy_galleryList);
wy_router.post('/chat', wy_chatCompletion);
wy_router.post('/asr', wy_asrTranscribe);
wy_router.post('/kb/upload', wy_kbUpload);
wy_router.get('/kb/docs', wy_kbDocs);
wy_router.delete('/kb/docs/:id', wy_kbDelete);
wy_router.post('/kb/ask', wy_kbAsk);
wy_router.post('/vision', wy_visionRecognize);

module.exports = wy_router;
