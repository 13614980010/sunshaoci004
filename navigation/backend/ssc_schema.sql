-- =====================================================================
-- 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-- 漫行 City Guide · MySQL 8.0 建库脚本（表结构部分）
-- 说明：表名、字段名统一 ssc_ 前缀；字符集 utf8mb4；时间列统一 DATETIME。
--      执行顺序：先本文件，再执行 ssc_seed.sql（测试数据）。
--      重建命令：mysql -u root -p < backend/ssc_schema.sql
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS ssc_navigation
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE ssc_navigation;

DROP TABLE IF EXISTS ssc_plan;
DROP TABLE IF EXISTS ssc_comment;
DROP TABLE IF EXISTS ssc_session;
DROP TABLE IF EXISTS ssc_favorite;
DROP TABLE IF EXISTS ssc_place;
DROP TABLE IF EXISTS ssc_user;
DROP TABLE IF EXISTS ssc_category;

-- 1. 分类表 ------------------------------------------------------------
CREATE TABLE ssc_category (
  ssc_id         INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  ssc_name       VARCHAR(30)  NOT NULL                COMMENT '分类名称',
  ssc_slug       VARCHAR(30)  NOT NULL                COMMENT '英文标识，前台筛选用',
  ssc_icon       VARCHAR(30)  NOT NULL                COMMENT '图标 symbol id',
  ssc_color      VARCHAR(16)  NOT NULL                COMMENT '主题色',
  ssc_summary    VARCHAR(200) DEFAULT NULL            COMMENT '一句话描述',
  ssc_sort_no    INT          NOT NULL DEFAULT 0      COMMENT '排序序号，升序',
  ssc_created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (ssc_id),
  UNIQUE KEY uk_ssc_category_name (ssc_name),
  UNIQUE KEY uk_ssc_category_slug (ssc_slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='地点分类';

-- 2. 地点表 ------------------------------------------------------------
CREATE TABLE ssc_place (
  ssc_id           INT UNSIGNED  NOT NULL AUTO_INCREMENT COMMENT '地点主键',
  ssc_title        VARCHAR(60)   NOT NULL                COMMENT '标题',
  ssc_subtitle     VARCHAR(120)  DEFAULT NULL            COMMENT '副标题',
  ssc_category_id  INT UNSIGNED  NOT NULL                COMMENT '所属分类',
  ssc_cover        VARCHAR(120)  NOT NULL                COMMENT '封面图路径',
  ssc_city         VARCHAR(30)   NOT NULL DEFAULT '杭州'  COMMENT '城市',
  ssc_district     VARCHAR(30)   DEFAULT NULL            COMMENT '行政区',
  ssc_address      VARCHAR(120)  DEFAULT NULL            COMMENT '详细地址',
  ssc_distance_km  DECIMAL(5,1)  NOT NULL DEFAULT 0.0    COMMENT '距市中心公里数',
  ssc_duration_min INT           NOT NULL DEFAULT 60     COMMENT '建议游玩分钟数',
  ssc_rating       DECIMAL(2,1)  NOT NULL DEFAULT 4.8    COMMENT '评分 0-5',
  ssc_price_level  TINYINT       NOT NULL DEFAULT 0      COMMENT '0 免费 1 人均<50 2 人均50-150',
  ssc_tags         VARCHAR(120)  DEFAULT NULL            COMMENT '标签，逗号分隔',
  ssc_summary      VARCHAR(255)  DEFAULT NULL            COMMENT '列表页摘要',
  ssc_content      TEXT                                  COMMENT '正文，段落用空行分隔',
  ssc_tips         TEXT                                  COMMENT '贴士，每行一条',
  ssc_open_hours   VARCHAR(80)   DEFAULT NULL            COMMENT '开放时间',
  ssc_views        INT           NOT NULL DEFAULT 0      COMMENT '浏览量',
  ssc_featured     TINYINT       NOT NULL DEFAULT 0      COMMENT '1 首页推荐',
  ssc_status       TINYINT       NOT NULL DEFAULT 1      COMMENT '1 上架 0 下架',
  ssc_created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  ssc_updated_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (ssc_id),
  KEY idx_ssc_place_category (ssc_category_id),
  KEY idx_ssc_place_status (ssc_status),
  KEY idx_ssc_place_views (ssc_views),
  CONSTRAINT fk_ssc_place_category FOREIGN KEY (ssc_category_id) REFERENCES ssc_category (ssc_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='地点';

-- 3. 用户表 ------------------------------------------------------------
CREATE TABLE ssc_user (
  ssc_id            INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  ssc_username      VARCHAR(20)  NOT NULL                COMMENT '登录名',
  ssc_password_hash CHAR(64)     NOT NULL                COMMENT 'scrypt 结果（hex）',
  ssc_salt          CHAR(32)     NOT NULL                COMMENT '每人独立盐值',
  ssc_nickname      VARCHAR(30)  NOT NULL                COMMENT '昵称',
  ssc_phone         VARCHAR(20)  DEFAULT NULL            COMMENT '手机号',
  ssc_email         VARCHAR(80)  DEFAULT NULL            COMMENT '邮箱',
  ssc_avatar_text   VARCHAR(2)   DEFAULT NULL            COMMENT '头像占位字',
  ssc_role          VARCHAR(10)  NOT NULL DEFAULT 'user' COMMENT 'admin / user',
  ssc_status        TINYINT      NOT NULL DEFAULT 1      COMMENT '1 正常 0 停用',
  ssc_created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  ssc_last_login_at DATETIME     DEFAULT NULL            COMMENT '最近登录时间',
  PRIMARY KEY (ssc_id),
  UNIQUE KEY uk_ssc_user_username (ssc_username),
  KEY idx_ssc_user_role (ssc_role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户';

-- 4. 收藏表 ------------------------------------------------------------
CREATE TABLE ssc_favorite (
  ssc_id         INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '收藏主键',
  ssc_user_id    INT UNSIGNED NOT NULL                COMMENT '用户',
  ssc_place_id   INT UNSIGNED NOT NULL                COMMENT '地点',
  ssc_created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (ssc_id),
  UNIQUE KEY uk_ssc_favorite_user_place (ssc_user_id, ssc_place_id),
  KEY idx_ssc_favorite_user (ssc_user_id),
  KEY idx_ssc_favorite_created (ssc_created_at),
  CONSTRAINT fk_ssc_favorite_user FOREIGN KEY (ssc_user_id) REFERENCES ssc_user (ssc_id) ON DELETE CASCADE,
  CONSTRAINT fk_ssc_favorite_place FOREIGN KEY (ssc_place_id) REFERENCES ssc_place (ssc_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='收藏关系';

-- 5. 登录会话表 --------------------------------------------------------
CREATE TABLE ssc_session (
  ssc_token      CHAR(48)     NOT NULL COMMENT '随机 token（24 字节 hex）',
  ssc_user_id    INT UNSIGNED NOT NULL COMMENT '用户',
  ssc_expires_at DATETIME     NOT NULL COMMENT '过期时间',
  ssc_created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '签发时间',
  PRIMARY KEY (ssc_token),
  KEY idx_ssc_session_user (ssc_user_id),
  CONSTRAINT fk_ssc_session_user FOREIGN KEY (ssc_user_id) REFERENCES ssc_user (ssc_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='登录会话';

-- 6. 评论表 ------------------------------------------------------------
CREATE TABLE ssc_comment (
  ssc_id         INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '评论主键',
  ssc_place_id   INT UNSIGNED NOT NULL                COMMENT '地点',
  ssc_user_id    INT UNSIGNED NOT NULL                COMMENT '用户',
  ssc_rating     TINYINT      NOT NULL DEFAULT 5      COMMENT '评分 1-5',
  ssc_content    VARCHAR(200) NOT NULL                COMMENT '评论内容',
  ssc_status     TINYINT      NOT NULL DEFAULT 1      COMMENT '1 正常 0 隐藏',
  ssc_created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发表时间',
  PRIMARY KEY (ssc_id),
  KEY idx_ssc_comment_place (ssc_place_id),
  KEY idx_ssc_comment_user (ssc_user_id),
  KEY idx_ssc_comment_created (ssc_created_at),
  CONSTRAINT fk_ssc_comment_place FOREIGN KEY (ssc_place_id) REFERENCES ssc_place (ssc_id) ON DELETE CASCADE,
  CONSTRAINT fk_ssc_comment_user FOREIGN KEY (ssc_user_id) REFERENCES ssc_user (ssc_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评论';

-- 7. 行程表 ------------------------------------------------------------
CREATE TABLE ssc_plan (
  ssc_id         INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '行程主键',
  ssc_user_id    INT UNSIGNED DEFAULT NULL            COMMENT '用户，未登录为 NULL',
  ssc_title      VARCHAR(60)  NOT NULL                COMMENT '行程标题',
  ssc_days       TINYINT      NOT NULL DEFAULT 1      COMMENT '天数 1-3',
  ssc_preference VARCHAR(60)  DEFAULT NULL            COMMENT '偏好关键词',
  ssc_party      VARCHAR(20)  DEFAULT NULL            COMMENT '同行人',
  ssc_content    TEXT         NOT NULL                COMMENT 'JSON：每天的时段安排',
  ssc_source     VARCHAR(10)  NOT NULL DEFAULT 'local' COMMENT 'llm / local',
  ssc_created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '生成时间',
  PRIMARY KEY (ssc_id),
  KEY idx_ssc_plan_user (ssc_user_id),
  CONSTRAINT fk_ssc_plan_user FOREIGN KEY (ssc_user_id) REFERENCES ssc_user (ssc_id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI 行程';

SET FOREIGN_KEY_CHECKS = 1;
