-- 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
-- 用途：在 MySQL Workbench / 命令行中一次性打开 ssc_navigation 的全部表
-- 用法：Workbench 连接 Local instance MySQL80 → 打开本文件 → Ctrl+Shift+Enter 全部执行

USE ssc_navigation;

-- ============ 1. 表清单 ============
SELECT TABLE_NAME AS '表名', TABLE_ROWS AS '行数', TABLE_COMMENT AS '注释'
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'ssc_navigation'
ORDER BY TABLE_NAME;

-- ============ 2. 表结构 ============
SHOW CREATE TABLE ssc_category;
SHOW CREATE TABLE ssc_place;
SHOW CREATE TABLE ssc_user;
SHOW CREATE TABLE ssc_favorite;
SHOW CREATE TABLE ssc_comment;
SHOW CREATE TABLE ssc_plan;
SHOW CREATE TABLE ssc_session;

-- ============ 3. 表数据 ============
SELECT * FROM ssc_category ORDER BY ssc_sort_no;
SELECT * FROM ssc_place ORDER BY ssc_id;
SELECT ssc_id, ssc_username, ssc_nickname, ssc_role, ssc_status, ssc_created_at FROM ssc_user ORDER BY ssc_id;
SELECT * FROM ssc_favorite ORDER BY ssc_id;
SELECT * FROM ssc_comment ORDER BY ssc_id;
SELECT ssc_id, ssc_user_id, ssc_title, ssc_days, ssc_preference, ssc_party, ssc_source, ssc_created_at FROM ssc_plan ORDER BY ssc_id;
SELECT ssc_token, ssc_user_id, ssc_expires_at, ssc_created_at FROM ssc_session ORDER BY ssc_created_at DESC;
