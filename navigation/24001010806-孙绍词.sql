-- =====================================================================
-- 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-- 漫行 City Guide · 数据库导出（mysqldump 全量：结构 + 数据）
-- 数据库：MySQL 8.0，库名 ssc_navigation，字符集 utf8mb4
-- 用法：mysql -u root -p < 24001010806-孙绍词.sql
-- 说明：本文件由 mysqldump 生成，用于交付与备份；
--      按执行顺序重建库的分步脚本见 backend/ssc_schema.sql 与 backend/ssc_seed.sql。
-- =====================================================================

-- MySQL dump 10.13  Distrib 8.0.29, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: ssc_navigation
-- ------------------------------------------------------
-- Server version	8.0.29

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `ssc_navigation`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `ssc_navigation` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `ssc_navigation`;

--
-- Table structure for table `ssc_category`
--

DROP TABLE IF EXISTS `ssc_category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ssc_category` (
  `ssc_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  `ssc_name` varchar(30) NOT NULL COMMENT '分类名称',
  `ssc_slug` varchar(30) NOT NULL COMMENT '英文标识，前台筛选用',
  `ssc_icon` varchar(30) NOT NULL COMMENT '图标 symbol id',
  `ssc_color` varchar(16) NOT NULL COMMENT '主题色',
  `ssc_summary` varchar(200) DEFAULT NULL COMMENT '一句话描述',
  `ssc_sort_no` int NOT NULL DEFAULT '0' COMMENT '排序序号，升序',
  `ssc_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`ssc_id`),
  UNIQUE KEY `uk_ssc_category_name` (`ssc_name`),
  UNIQUE KEY `uk_ssc_category_slug` (`ssc_slug`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='地点分类';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ssc_category`
--

LOCK TABLES `ssc_category` WRITE;
/*!40000 ALTER TABLE `ssc_category` DISABLE KEYS */;
INSERT INTO `ssc_category` VALUES (1,'湖山散步','lake-hill','icon-leaf','#2f6a5b','环湖步道、山间小径与日落观景点，适合半天慢慢走。',1,'2026-12-05 15:51:03'),(2,'咖啡小坐','coffee','icon-cup','#a4713f','能坐下来发呆一下午的独立咖啡馆与书店。',2,'2026-12-05 15:51:03'),(3,'艺文空间','art','icon-frame','#7a5c8f','美术馆、旧厂房与不定期更新的小展览。',3,'2026-12-05 15:51:03'),(4,'老街市集','market','icon-shop','#c0613f','有烟火气的老街、菜场与周末手作市集。',4,'2026-12-05 15:51:03'),(5,'夜色微醺','night','icon-moon','#2f4a6a','入夜后的河岸、天台与营业到凌晨的小酒馆。',5,'2026-12-05 15:51:03'),(6,'公园草坪','park','icon-leaf','#4a7040','城市里的草坪与口袋公园，带一块垫子和一本书就能待一下午。',6,'2026-12-07 14:15:11'),(7,'书店阅读','book','icon-book','#8a5a3b','能安静翻书的地方，旧书新书都有，多数可以坐下来读。',7,'2026-12-07 14:15:11'),(8,'亲子去处','family','icon-heart','#c98a3f','推车能进、有厕所和长椅，带孩子也能完整走完的路线。',8,'2026-12-07 14:15:11');
/*!40000 ALTER TABLE `ssc_category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ssc_comment`
--

DROP TABLE IF EXISTS `ssc_comment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ssc_comment` (
  `ssc_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '评论主键',
  `ssc_place_id` int unsigned NOT NULL COMMENT '地点',
  `ssc_user_id` int unsigned NOT NULL COMMENT '用户',
  `ssc_rating` tinyint NOT NULL DEFAULT '5' COMMENT '评分 1-5',
  `ssc_content` varchar(200) NOT NULL COMMENT '评论内容',
  `ssc_status` tinyint NOT NULL DEFAULT '1' COMMENT '1 正常 0 隐藏',
  `ssc_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发表时间',
  PRIMARY KEY (`ssc_id`),
  KEY `idx_ssc_comment_place` (`ssc_place_id`),
  KEY `idx_ssc_comment_user` (`ssc_user_id`),
  KEY `idx_ssc_comment_created` (`ssc_created_at`),
  CONSTRAINT `fk_ssc_comment_place` FOREIGN KEY (`ssc_place_id`) REFERENCES `ssc_place` (`ssc_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ssc_comment_user` FOREIGN KEY (`ssc_user_id`) REFERENCES `ssc_user` (`ssc_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='评论';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ssc_comment`
--

LOCK TABLES `ssc_comment` WRITE;
/*!40000 ALTER TABLE `ssc_comment` DISABLE KEYS */;
INSERT INTO `ssc_comment` VALUES (1,1,2,5,'六点到的，雾正好，桥上只有三个人。太阳一出来雾就散了，早起的四十分钟很值。',1,'2026-11-29 15:51:03'),(2,1,3,4,'风景没话说，就是停车不方便，建议骑共享单车过来。',1,'2026-12-02 15:51:03'),(3,1,4,5,'第一次看到西湖这么安静的样子，水面上什么都没有。',1,'2026-12-04 15:51:03'),(4,2,3,5,'走到理安寺那一段石板路有点滑，但溪水声真的会让人放松下来。',1,'2026-11-30 15:51:03'),(5,2,2,4,'夏天来很凉快，蚊子也确实多，驱蚊水一定要带。',1,'2026-12-03 15:51:03'),(6,3,4,5,'日落在岩石上看的，城市灯亮起来那一下全场都在拍照。',1,'2026-12-01 15:51:03'),(7,3,2,4,'台阶比想象中好走，就是山顶人有点多，要早点去占位置。',1,'2026-12-04 15:51:03'),(8,5,2,5,'窗边四个位置，等了一会儿才坐到。手冲很干净，橙皮美式很特别。',1,'2026-11-29 15:51:03'),(9,5,4,5,'店里不放音乐这点太好了，看完了半本书。',1,'2026-12-03 15:51:03'),(10,6,3,4,'二楼自习区很安静，插座够用，橘猫一直在楼梯上睡觉。',1,'2026-11-30 15:51:03'),(11,7,2,5,'天窗的光在墙上走，看了四十分钟。展签写得好，值得读。',1,'2026-12-01 15:51:03'),(12,7,4,5,'工作日去的，几乎包场，园区里也很好逛。',1,'2026-12-04 15:51:03'),(13,10,3,5,'傍晚六点到的，灯刚亮起来，河边有人在洗菜，很有生活气。',1,'2026-11-30 15:51:03'),(14,10,2,5,'比想象中安静，没有被完全商业化，这点很难得。',1,'2026-12-02 15:51:03'),(15,10,4,4,'路窄，节假日人会挤，建议错峰。',1,'2026-12-03 15:51:03'),(16,11,4,5,'七点到的葱包桧摊还热着，两块钱一个，加蛋更香。',1,'2026-12-02 15:51:03'),(17,12,2,5,'后甲板风很大但值得，过桥洞的时候水面全是光。',1,'2026-12-03 15:51:03'),(18,12,3,4,'讲解声音有点小，坐在船舱后排听不太清。',1,'2026-12-05 15:51:03'),(19,13,4,5,'青柠紫苏那杯很好喝，九点后风大，店家给了毯子。',1,'2026-12-04 15:51:03'),(20,14,2,4,'一个人走完全程，梧桐的影子很好看，湖边有点冷。',1,'2026-12-04 15:51:03');
/*!40000 ALTER TABLE `ssc_comment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ssc_favorite`
--

DROP TABLE IF EXISTS `ssc_favorite`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ssc_favorite` (
  `ssc_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '收藏主键',
  `ssc_user_id` int unsigned NOT NULL COMMENT '用户',
  `ssc_place_id` int unsigned NOT NULL COMMENT '地点',
  `ssc_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (`ssc_id`),
  UNIQUE KEY `uk_ssc_favorite_user_place` (`ssc_user_id`,`ssc_place_id`),
  KEY `idx_ssc_favorite_user` (`ssc_user_id`),
  KEY `idx_ssc_favorite_created` (`ssc_created_at`),
  KEY `fk_ssc_favorite_place` (`ssc_place_id`),
  CONSTRAINT `fk_ssc_favorite_place` FOREIGN KEY (`ssc_place_id`) REFERENCES `ssc_place` (`ssc_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ssc_favorite_user` FOREIGN KEY (`ssc_user_id`) REFERENCES `ssc_user` (`ssc_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='收藏关系';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ssc_favorite`
--

LOCK TABLES `ssc_favorite` WRITE;
/*!40000 ALTER TABLE `ssc_favorite` DISABLE KEYS */;
INSERT INTO `ssc_favorite` VALUES (1,2,1,'2026-11-29 15:51:03'),(2,2,5,'2026-11-29 15:51:03'),(3,2,10,'2026-11-30 15:51:03'),(4,2,7,'2026-12-01 15:51:03'),(5,2,12,'2026-12-04 15:51:03'),(6,3,2,'2026-11-29 15:51:03'),(7,3,13,'2026-11-30 15:51:03'),(8,3,3,'2026-12-01 15:51:03'),(9,3,11,'2026-12-02 15:51:03'),(10,3,1,'2026-12-03 15:51:03'),(11,4,10,'2026-11-30 15:51:03'),(12,4,14,'2026-12-01 15:51:03'),(13,4,7,'2026-12-02 15:51:03'),(14,4,6,'2026-12-03 15:51:03'),(15,4,12,'2026-12-04 15:51:03'),(16,4,5,'2026-12-05 15:51:03'),(17,1,10,'2026-12-03 15:51:03');
/*!40000 ALTER TABLE `ssc_favorite` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ssc_place`
--

DROP TABLE IF EXISTS `ssc_place`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ssc_place` (
  `ssc_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '地点主键',
  `ssc_title` varchar(60) NOT NULL COMMENT '标题',
  `ssc_subtitle` varchar(120) DEFAULT NULL COMMENT '副标题',
  `ssc_category_id` int unsigned NOT NULL COMMENT '所属分类',
  `ssc_cover` varchar(120) NOT NULL COMMENT '封面图路径',
  `ssc_city` varchar(30) NOT NULL DEFAULT '杭州' COMMENT '城市',
  `ssc_district` varchar(30) DEFAULT NULL COMMENT '行政区',
  `ssc_address` varchar(120) DEFAULT NULL COMMENT '详细地址',
  `ssc_distance_km` decimal(5,1) NOT NULL DEFAULT '0.0' COMMENT '距市中心公里数',
  `ssc_duration_min` int NOT NULL DEFAULT '60' COMMENT '建议游玩分钟数',
  `ssc_rating` decimal(2,1) NOT NULL DEFAULT '4.8' COMMENT '评分 0-5',
  `ssc_price_level` tinyint NOT NULL DEFAULT '0' COMMENT '0 免费 1 人均<50 2 人均50-150',
  `ssc_tags` varchar(120) DEFAULT NULL COMMENT '标签，逗号分隔',
  `ssc_summary` varchar(255) DEFAULT NULL COMMENT '列表页摘要',
  `ssc_content` text COMMENT '正文，段落用空行分隔',
  `ssc_tips` text COMMENT '贴士，每行一条',
  `ssc_open_hours` varchar(80) DEFAULT NULL COMMENT '开放时间',
  `ssc_views` int NOT NULL DEFAULT '0' COMMENT '浏览量',
  `ssc_featured` tinyint NOT NULL DEFAULT '0' COMMENT '1 首页推荐',
  `ssc_status` tinyint NOT NULL DEFAULT '1' COMMENT '1 上架 0 下架',
  `ssc_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `ssc_updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`ssc_id`),
  KEY `idx_ssc_place_category` (`ssc_category_id`),
  KEY `idx_ssc_place_status` (`ssc_status`),
  KEY `idx_ssc_place_views` (`ssc_views`),
  CONSTRAINT `fk_ssc_place_category` FOREIGN KEY (`ssc_category_id`) REFERENCES `ssc_category` (`ssc_id`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='地点';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ssc_place`
--

LOCK TABLES `ssc_place` WRITE;
/*!40000 ALTER TABLE `ssc_place` DISABLE KEYS */;
INSERT INTO `ssc_place` VALUES (1,'断桥晨雾','六点二十分的西湖，只属于早起的人',1,'images/lake-dawn.jpg','杭州','西湖区','北山街断桥残雪',1.2,60,4.9,0,'日出,环湖,摄影','太阳还没翻过宝石山，湖面浮着一层薄雾，断桥上的石栏被露水打湿。这是西湖一天里最安静的四十分钟。','清晨的断桥和白堤几乎没有人，湖面雾气压得很低，远处保俶塔只剩一个轮廓。沿白堤往东走，六点四十左右太阳会从宝石山后升起来，光斜着打在水面上，摇橹船正好从桥洞下经过。\n建议从北山街一侧上桥，走完白堤后右转进入孤山，全程约两公里，平路，穿双软底鞋就够。\n如果起得更早，可以在桥头买一杯热豆浆，坐在石凳上等天亮。风大，外套要带一件。','最佳时段：日出前 30 分钟至日出后 20 分钟\\n雾天比晴天更好看，出行前看一下湿度\\n周末六点半后旅行团陆续到达，建议七点前离开','全天开放（建议 05:50 - 07:30）',1272,1,1,'2026-10-26 15:51:03','2026-12-05 15:51:03'),(2,'九溪十八涧','沿溪水往山里走，走到听不见城市',1,'images/bamboo-path.jpg','杭州','西湖区','九溪路九溪烟树入口',6.4,150,4.8,0,'溪水,竹林,徒步','一条几乎全在树荫里的溪谷路线，石板路顺水而上，两侧是茶园和竹林，夏天比市区低三到五度。','从九溪烟树入口进去，前一段是宽阔的柏油路，走到理安寺附近开始变成石板小径，溪水就在路边，可以随时停下来洗手。\n中段叫“十八涧”，路窄，石头有点滑，会经过几处需要踩着石墩过溪的地方，雨天不建议走。竹林在接近龙井村的一段最密，风过时整片会响。\n终点接龙井村，村里有农家菜和茶室，走完全程约两个半小时，可以原路返回，也可以从龙井村坐公交下山。','穿防滑的鞋，石板上有青苔\\n带驱蚊水，夏季蚊虫多\\n雨天溪水上涨，不要强行过石墩','全天开放（建议 08:00 - 16:00 进入）',964,1,1,'2026-11-02 15:51:03','2026-12-05 15:51:03'),(3,'宝石山蛤蟆峰','爬到城市头顶，看一次完整的日落',1,'images/hill-view.jpg','杭州','西湖区','宝石山初阳台入口',2.8,90,4.7,0,'登高,日落,城市天际线','从山脚到蛤蟆峰只要二十多分钟，却能把西湖、城市和远山一次看全。日落时分最值得。','宝石山是西湖边上最容易爬的一座山，台阶修得很好，从初阳台上去二十多分钟就能到蛤蟆峰。山顶是几块裸露的大岩石，坐着正好，视野没有遮挡。\n傍晚五点半以后，西边的天会先变成橙色，然后是粉紫色，湖面开始反光，城市的路灯一点点亮起来。这个时间点山顶人会多，但气氛很好，大家都很安静。\n下山可以往保俶塔方向走，塔边的平台也能看夜景，之后从北山街下来，正好接上晚饭。','日落前 40 分钟到山顶占位置\\n岩石上没有护栏，注意脚下\\n带手电或手机照明下山','全天开放（建议 16:30 - 19:00）',1488,1,1,'2026-11-09 15:51:03','2026-12-05 15:51:03'),(4,'龙井村茶园','在茶垄之间走一整个上午',1,'images/tea-field.jpg','杭州','西湖区','龙井村狮峰山茶区',8.1,120,4.8,1,'茶园,手作,春日','茶垄顺着山势一层层排开，清明前后是最忙也最好看的季节，可以跟着茶农上山看采茶。','从龙井村口往狮峰山方向走，路两边全是茶垄，一层一层顺着坡修上去，中间留着窄窄的土路。三月底到四月中是采茶季，天刚亮就能看到背着竹篓的采茶人。\n村里不少茶农开放了自家的炒茶间，可以看手工辉锅，也可以坐下来喝一杯当季的龙井，价格比景区商店实在。\n建议不要只走主路，往深处的小岔路拐进去，人少，能看到整片山坡的茶园，拍照也更好看。','采茶季（3 月下旬至 4 月中）最好看\\n买茶先喝后买，问清产地与采摘时间\\n山路较窄，自驾请停在村口停车场','村内茶园全天开放，茶室 08:00 - 18:00',742,0,1,'2026-11-16 15:51:03','2026-12-05 15:51:03'),(5,'风荷咖啡','北山街的老房子，窗边正对着一排梧桐',2,'images/cafe.jpg','杭州','西湖区','北山街 32 号',1.5,60,4.7,1,'手冲,窗边,安静','一间只有八个座位的小店，手冲做得认真，下午三点以后光会斜着穿过梧桐叶落在桌上。','店面在老居民楼的一层，门口两级台阶，推门进去是一条长吧台，剩下就是靠窗的四个位置。豆子每周换一次，浅烘偏多，手冲会问你要不要闻一下干香。\n招牌是一杯加了橙皮的冰美式，夏天点的人最多；冬天适合坐窗边喝热拿铁，光从梧桐叶的缝里漏下来，桌面上会一直在动。\n店里不放背景音乐，只有磨豆机和路上车经过的声音，很多人带着书来，一坐就是一个下午。','周末下午两点后基本满座，工作日上午最空\\n店内无插座，不适合长时间办公\\n可以外带，自带杯减 3 元','09:00 - 19:00（周一 13:00 开门）',1792,1,1,'2026-10-20 15:51:03','2026-12-05 15:51:03'),(6,'半册书店','书不多，但每一本都被读过',2,'images/bookstore.jpg','杭州','拱墅区','小河路 128 号',3.2,75,4.6,1,'书店,咖啡,插座','二层小楼，一楼卖书和咖啡，二楼是自习区，靠墙一整面旧书架，选书有明显的个人口味。','书店开在一栋老居民楼的二层，楼梯窄，扶手被摸得发亮。一楼是书和吧台，文学、城市观察和植物类占了大多数，书脊上贴着店员手写的短评标签。\n二楼是自习区，长桌靠窗，插座在桌板下面，安静得能听见翻页声。点一杯咖啡就可以坐一下午，没有人会来催。\n店里有一只很胖的橘猫，通常睡在楼梯转角，心情好的时候会让人摸。','二楼自习区请把手机调静音\\n店内书籍可拆封阅读，读完请放回原位\\n咖啡续杯半价','10:00 - 21:00（周二闭店）',1105,0,1,'2026-11-23 15:51:03','2026-12-05 15:51:03'),(7,'天目里美术馆','混凝土与天光，一次安静的展览',3,'images/gallery.jpg','杭州','西湖区','天目山路 398 号',4.6,100,4.9,1,'展览,建筑,天光','清水混凝土的空间里开了一个巨大的天窗，光是展品之外的另一半内容，工作日下午人最少。','美术馆在天目里园区北侧，从入口进去要走过一段很长的廊道，混凝土墙面留着模板的纹理。主展厅顶部开了一个直径十几米的天窗，光会随着时间在墙面和地面上移动。\n展览三个月一换，以当代艺术和建筑为主，展签写得克制，值得慢慢读。地下一层有一个小放映厅，循环播放与展览相关的影像。\n看完展可以在园区里逛一圈，书店、买手店和咖啡馆都在步行五分钟范围内。','周一闭馆，需在公众号提前预约\\n展厅内禁止使用闪光灯\\n寄存柜在入口右手边，免费','10:00 - 18:00（周一闭馆，17:30 停止入场）',2001,1,1,'2026-11-06 15:51:03','2026-12-05 15:51:03'),(8,'象山艺术公社','旧厂房改的园区，展览和工作室混在一起',3,'images/gallery.jpg','杭州','西湖区','转塘象山路 352 号',11.2,120,4.5,0,'旧厂房,工作室,免费','红砖厂房加钢结构，园区里散落着十几间对外开放的工作室，周末常有小规模展览和市集。','园区是上世纪的老厂房改的，红砖墙没有粉刷，钢架和管道都保留着，新加的部分全是玻璃和浅色木头。\n里面有十几间工作室，陶艺、版画、金工都有，门口挂着牌子，写着今天是否开放，走进去就能看人干活，也接受体验预约。\n主展馆的展览规模不大，但更替很勤，基本每个月都有新的。园区中间有一片草坪，天气好的时候有人带着野餐垫坐着。','多数工作室周一休息\\n陶艺体验需提前一天预约\\n园区内可以拍照，进入工作室请先询问','园区全天开放，展馆 10:00 - 17:30',623,0,1,'2026-11-27 15:51:03','2026-12-05 15:51:03'),(9,'旧工厂书店','在六米高的车间里找一本书',3,'images/bookstore.jpg','杭州','拱墅区','大兜路历史街区 6 号楼',3.8,90,4.6,1,'工业风,书店,展览','保留了厂房的行车梁和高窗，书架直接做到六米高，取书要用梯子，晚上有小型分享会。','书店占据了一整个旧车间，屋顶的行车梁还挂在上面，高窗把光切成一条一条落在书架之间。靠墙的书架做到六米高，最上面几层要用木梯才够得着。\n一层是人文社科与设计类，二层是一圈回廊，放着旧杂志和画册，可以拿下来坐在台阶上看。晚上常有作者分享会，一场三四十人，位置要提前占。\n店里的咖啡偏深烘，配一块柠檬磅蛋糕刚好，价格不高。','分享会信息贴在门口黑板上\\n二层回廊不能倚靠栏杆\\n周一上午盘点，不营业','10:30 - 22:00',878,0,1,'2026-11-20 15:51:03','2026-12-05 15:51:03'),(10,'小河直街','一条还住着人的老街',4,'images/old-street.jpg','杭州','拱墅区','小河直街历史街区',4.2,90,4.8,0,'老街,烟火气,傍晚','白墙黛瓦沿河排开，居民照旧在门口择菜、晒被单，游客和日常生活混在一起，傍晚灯亮起来最好看。','小河直街沿运河的支流展开，两侧是清末民初的老房子，白墙、木格窗、石板路，宽度只够两个人并肩走。\n这里没有被完全商业化成景区，沿街还住着老居民，门口摆着菜篮和竹椅，下午有人坐在河边打牌。开了几家小馆子和手作铺，多是本地人经营。\n傍晚五点半以后，屋檐下的灯一盏盏亮起来，河面反着暖色的光，是一天里最好看的时候。','沿河石板路雨后湿滑\\n居民区请降低音量，不要进入院落\\n推荐傍晚五点到七点之间','街区全天开放，店铺 10:00 - 22:00',2225,1,1,'2026-10-29 15:51:03','2026-12-05 15:51:03'),(11,'大马弄早市','七点半的菜场，是一座城市最实在的样子',4,'images/old-street.jpg','杭州','上城区','大马弄社区菜场',3.1,60,4.7,1,'菜场,早餐,烟火气','一条两百米长的巷子，两边是菜摊、卤味、现做的葱包桧，早上七点半最热闹，九点后陆续收摊。','大马弄是条很窄的巷子，两边挤着几十个摊位，蔬菜、河鲜、卤味、现炸的油条都有。摊主吆喝用的是本地话，砍价声此起彼伏。\n巷子中段有一家开了三十年的葱包桧摊，铁板一直热着，两块钱一个，加蛋另算。旁边还有现磨豆浆和酒酿圆子。\n八点半以后人流开始散，摊主陆续收摊，想看到最热闹的样子要早去。菜场外围有几家面馆，早上六点就开门。','早市 05:30 - 09:30，越早越热闹\\n现金和手机支付都支持\\n拍照请先和摊主打招呼','05:30 - 09:30（周一休市）',512,0,1,'2026-11-29 15:51:03','2026-12-05 15:51:03'),(12,'运河夜航','从水上穿过整座城市的灯',5,'images/canal-night.jpg','杭州','拱墅区','武林门码头',2.4,70,4.8,2,'游船,夜景,运河','一趟五十分钟的夜航，从武林门到拱宸桥，两岸的桥、老房子和灯光全从水面上过一遍。','船从武林门码头出发，往北开到拱宸桥再折返，全程五十分钟左右。船舱是封闭的，也可以站到后甲板，风大但视野好。\n沿途会经过十几座桥，每座桥的样式都不一样，桥洞里的灯把水面照成一条条暖色的带子。快到拱宸桥时，两岸的老房子和沿河的灯笼会一起出现。\n船上有讲解，声音不大，讲的是运河的历史和沿线的桥。冬天甲板冷，建议带件外套。','末班船 21:00，建议提前一天在码头购票\\n后甲板风大，注意保暖\\n雨天正常发船，但视野会受影响','18:30 - 21:00（每 30 分钟一班）',1634,1,1,'2026-11-13 15:51:03','2026-12-05 15:51:03'),(13,'天台小酒馆','抬头是城市，低头是一杯酒',5,'images/rooftop.jpg','杭州','上城区','南山路 208 号 7 层',2.0,90,4.6,2,'天台,夜景,小酒馆','七层楼顶的天台，几张矮桌和一串灯，调酒只有八款，风大的时候会发毯子。','入口在巷子里一部老电梯，上到七层还要再走一段楼梯，推开门就是一个两百平方米的天台。木地板，矮桌，铁艺椅子，顶上挂着一串暖黄色的灯。\n酒单只有八款，以金酒和朗姆为基底，调酒师会问你喜欢酸的还是苦的。最受欢迎的一杯加了青柠和紫苏，喝起来像夏天的晚上。\n天台的西侧正对着一片老居民区，屋顶层层叠叠，远处能看到高架的车灯。晚上九点以后风大，店家会把毯子递过来。','雨天不开放天台，只开室内\\n座位不接受预订，先到先得\\n22:30 后停止点单','19:00 - 24:00（周一休息）',1345,0,1,'2026-11-25 15:51:03','2026-12-05 15:51:03'),(14,'南山路夜行','从美术馆走到湖边，四十分钟的夜路',5,'images/canal-night.jpg','杭州','上城区','南山路中国美院一带',1.8,40,4.5,0,'夜行,梧桐,湖边','梧桐树把路灯遮成碎片，沿路是美术馆、老房子和小店，走到湖边正好四十分钟，适合睡前散步。','南山路这一段两侧全是高大的梧桐，路灯从叶子里漏下来，地面是一块一块的光斑。路西侧是美院的老校区，砖红色的墙面夜里看更有质感。\n沿路有几家开到深夜的小店，卖明信片、唱片和热红酒，也有不打烊的便利店。走到底就是西湖边的涌金门，湖面很黑，对岸的灯连成一条线。\n整条路走完四十分钟左右，人不多，适合一个人戴着耳机慢慢走。','夜里湖边风大，带件外套\\n部分路段人行道较窄，注意电动车\\n推荐 20:00 - 22:00 之间','全天开放（推荐 20:00 - 22:00）',934,0,1,'2026-12-02 15:51:03','2026-12-05 15:51:03');
/*!40000 ALTER TABLE `ssc_place` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ssc_plan`
--

DROP TABLE IF EXISTS `ssc_plan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ssc_plan` (
  `ssc_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '行程主键',
  `ssc_user_id` int unsigned DEFAULT NULL COMMENT '用户，未登录为 NULL',
  `ssc_title` varchar(60) NOT NULL COMMENT '行程标题',
  `ssc_days` tinyint NOT NULL DEFAULT '1' COMMENT '天数 1-3',
  `ssc_preference` varchar(60) DEFAULT NULL COMMENT '偏好关键词',
  `ssc_party` varchar(20) DEFAULT NULL COMMENT '同行人',
  `ssc_content` text NOT NULL COMMENT 'JSON：每天的时段安排',
  `ssc_source` varchar(10) NOT NULL DEFAULT 'local' COMMENT 'llm / local',
  `ssc_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '生成时间',
  PRIMARY KEY (`ssc_id`),
  KEY `idx_ssc_plan_user` (`ssc_user_id`),
  CONSTRAINT `fk_ssc_plan_user` FOREIGN KEY (`ssc_user_id`) REFERENCES `ssc_user` (`ssc_id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='AI 行程';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ssc_plan`
--

LOCK TABLES `ssc_plan` WRITE;
/*!40000 ALTER TABLE `ssc_plan` DISABLE KEYS */;
INSERT INTO `ssc_plan` VALUES (1,2,'一个人的慢周末',1,'安静,散步,咖啡','一个人','{\"days\":[{\"day\":1,\"theme\":\"湖边与咖啡\",\"items\":[{\"time\":\"06:20\",\"placeId\":1,\"title\":\"断桥晨雾\",\"desc\":\"赶在日出前上桥，看完雾再沿白堤走到孤山。\"},{\"time\":\"10:00\",\"placeId\":5,\"title\":\"风荷咖啡\",\"desc\":\"窗边手冲，坐到中午。\"},{\"time\":\"15:30\",\"placeId\":3,\"title\":\"宝石山蛤蟆峰\",\"desc\":\"上山等日落，城市灯亮后下山。\"}]}]}','local','2026-12-01 15:51:03'),(2,3,'带朋友逛两天',2,'老街,夜景,展览','朋友','{\"days\":[{\"day\":1,\"theme\":\"老街与运河\",\"items\":[{\"time\":\"08:00\",\"placeId\":11,\"title\":\"大马弄早市\",\"desc\":\"吃葱包桧和豆浆。\"},{\"time\":\"14:00\",\"placeId\":10,\"title\":\"小河直街\",\"desc\":\"沿河走，看傍晚灯亮。\"},{\"time\":\"18:30\",\"placeId\":12,\"title\":\"运河夜航\",\"desc\":\"武林门码头上船。\"}]},{\"day\":2,\"theme\":\"湖山与艺文\",\"items\":[{\"time\":\"07:00\",\"placeId\":2,\"title\":\"九溪十八涧\",\"desc\":\"顺溪而上到龙井村。\"},{\"time\":\"14:30\",\"placeId\":7,\"title\":\"天目里美术馆\",\"desc\":\"看当期展览。\"}]}]}','local','2026-12-03 15:51:03'),(8,5,'一个人的一日漫行',1,'湖边散步','一个人','{\"source\":\"local\",\"title\":\"一个人的一日漫行\",\"summary\":\"按“湖边散步”的偏好，从 14 个地点里挑出 3 个，按距离与评分排了顺序。\",\"days\":[{\"day\":1,\"theme\":\"湖山散步\",\"items\":[{\"time\":\"07:30\",\"placeId\":1,\"title\":\"断桥晨雾\",\"desc\":\"湖山散步 · 太阳还没翻过宝石山，湖面浮着一层薄雾，断桥上的石栏被\"},{\"time\":\"10:00\",\"placeId\":2,\"title\":\"九溪十八涧\",\"desc\":\"湖山散步 · 一条几乎全在树荫里的溪谷路线，石板路顺水而上，两侧是\"},{\"time\":\"14:30\",\"placeId\":3,\"title\":\"宝石山蛤蟆峰\",\"desc\":\"湖山散步 · 从山脚到蛤蟆峰只要二十多分钟，却能把西湖、城市和远山\"}]}],\"tips\":[\"相邻地点之间的距离已尽量控制在 5 公里内，建议步行 + 地铁组合\",\"出发前在“我的收藏”里确认一遍想去的地点，闭馆时间以详情页为准\"]}','local','2026-12-05 18:03:35'),(9,5,'和恋人的一日漫行',1,'湖边散步、随便走走','和恋人','{\"source\":\"local\",\"title\":\"和恋人的一日漫行\",\"summary\":\"按“湖边散步、随便走走”的偏好，从 14 个地点里挑出 3 个，按距离与评分排了顺序。\",\"days\":[{\"day\":1,\"theme\":\"湖山散步\",\"items\":[{\"time\":\"07:30\",\"placeId\":1,\"title\":\"断桥晨雾\",\"desc\":\"湖山散步 · 太阳还没翻过宝石山，湖面浮着一层薄雾，断桥上的石栏被\"},{\"time\":\"10:00\",\"placeId\":2,\"title\":\"九溪十八涧\",\"desc\":\"湖山散步 · 一条几乎全在树荫里的溪谷路线，石板路顺水而上，两侧是\"},{\"time\":\"14:30\",\"placeId\":3,\"title\":\"宝石山蛤蟆峰\",\"desc\":\"湖山散步 · 从山脚到蛤蟆峰只要二十多分钟，却能把西湖、城市和远山\"}]}],\"tips\":[\"相邻地点之间的距离已尽量控制在 5 公里内，建议步行 + 地铁组合\",\"出发前在“我的收藏”里确认一遍想去的地点，闭馆时间以详情页为准\"]}','local','2026-12-05 19:43:14'),(10,6,'带爸妈的轻松半日',1,'平路,茶馆,老街','长辈','{\"days\":[{\"day\":1,\"theme\":\"湖边与老街\",\"items\":[{\"time\":\"09:00\",\"placeId\":10,\"title\":\"小河直街\",\"desc\":\"平路慢走，沿途找一家茶馆坐下。\"},{\"time\":\"11:30\",\"placeId\":11,\"title\":\"大马弄早市\",\"desc\":\"吃点本地小吃，避开正午的太阳。\"}]}]}','local','2026-12-04 14:15:11'),(11,7,'下雨天的三个室内去处',1,'室内,展览,书店','一个人','{\"days\":[{\"day\":1,\"theme\":\"艺文与书\",\"items\":[{\"time\":\"10:00\",\"placeId\":7,\"title\":\"天目里美术馆\",\"desc\":\"看当期展览，天光最好的一段时间。\"},{\"time\":\"14:00\",\"placeId\":9,\"title\":\"旧工厂书店\",\"desc\":\"六米高的书架，翻一下午画册。\"}]}]}','local','2026-12-04 14:15:11'),(12,8,'两天的亲子路线',2,'亲子,草坪,短程','孩子','{\"days\":[{\"day\":1,\"theme\":\"草坪与溪水\",\"items\":[{\"time\":\"09:30\",\"placeId\":2,\"title\":\"九溪十八涧\",\"desc\":\"只走前段平路，溪边玩水半小时就返程。\"},{\"time\":\"15:00\",\"placeId\":6,\"title\":\"半册书店\",\"desc\":\"二楼自习区有绘本，孩子可以坐着看。\"}]},{\"day\":2,\"theme\":\"老街与夜航\",\"items\":[{\"time\":\"10:00\",\"placeId\":10,\"title\":\"小河直街\",\"desc\":\"白天的老街人少，适合推车。\"},{\"time\":\"18:30\",\"placeId\":12,\"title\":\"运河夜航\",\"desc\":\"坐船看灯，全程一小时。\"}]}]}','local','2026-12-04 14:15:11'),(13,2,'一个人的雨天备份行程',1,'安静,咖啡,书店','一个人','{\"days\":[{\"day\":1,\"theme\":\"咖啡与书\",\"items\":[{\"time\":\"10:30\",\"placeId\":5,\"title\":\"风荷咖啡\",\"desc\":\"窗边手冲，看雨落在梧桐上。\"},{\"time\":\"14:30\",\"placeId\":9,\"title\":\"旧工厂书店\",\"desc\":\"二层回廊翻旧杂志。\"}]}]}','local','2026-12-04 14:15:11');
/*!40000 ALTER TABLE `ssc_plan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ssc_session`
--

DROP TABLE IF EXISTS `ssc_session`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ssc_session` (
  `ssc_token` char(48) NOT NULL COMMENT '随机 token（24 字节 hex）',
  `ssc_user_id` int unsigned NOT NULL COMMENT '用户',
  `ssc_expires_at` datetime NOT NULL COMMENT '过期时间',
  `ssc_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '签发时间',
  PRIMARY KEY (`ssc_token`),
  KEY `idx_ssc_session_user` (`ssc_user_id`),
  CONSTRAINT `fk_ssc_session_user` FOREIGN KEY (`ssc_user_id`) REFERENCES `ssc_user` (`ssc_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='登录会话';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ssc_session`
--

LOCK TABLES `ssc_session` WRITE;
/*!40000 ALTER TABLE `ssc_session` DISABLE KEYS */;
INSERT INTO `ssc_session` VALUES ('98c5dcaca5bfcdade97548b47f049196173874a3694e8704',5,'2026-12-12 14:15:11','2026-12-07 13:22:15'),('a1873dbe43b85ed064970bcaeb2f877bbf4ea159bc23eab3',5,'2026-12-11 14:15:11','2026-12-07 13:22:06'),('bd39c6288d7b8440e802350fc6271b435381b62b493a848e',1,'2026-12-13 14:15:11','2026-12-07 13:39:21'),('dfc655216eefb5ccd8744324a25be7e10f4795b1d861ec1a',5,'2026-12-10 14:15:11','2026-12-05 18:03:11'),('e121a8c4a118b35abc80d7a9bfa7f55f444d85636c49b9b3',1,'2026-12-14 14:15:11','2026-12-07 13:46:30'),('f5bec83c7632b065d74cd36819a81722b0aa45703894d0f9',1,'2026-12-07 14:15:11','2026-12-05 16:48:38'),('f649d44d757229e495d31c52c2e04831916d8ba42f7e2ad2',1,'2026-12-09 14:15:11','2026-12-05 17:43:03'),('f87eff8566a02fe18b72286750482ccc9f6d0fb4c19af047',1,'2026-12-08 14:15:11','2026-12-05 16:49:15');
/*!40000 ALTER TABLE `ssc_session` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ssc_user`
--

DROP TABLE IF EXISTS `ssc_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ssc_user` (
  `ssc_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  `ssc_username` varchar(20) NOT NULL COMMENT '登录名',
  `ssc_password_hash` char(64) NOT NULL COMMENT 'scrypt 结果（hex）',
  `ssc_salt` char(32) NOT NULL COMMENT '每人独立盐值',
  `ssc_nickname` varchar(30) NOT NULL COMMENT '昵称',
  `ssc_phone` varchar(20) DEFAULT NULL COMMENT '手机号',
  `ssc_email` varchar(80) DEFAULT NULL COMMENT '邮箱',
  `ssc_avatar_text` varchar(2) DEFAULT NULL COMMENT '头像占位字',
  `ssc_role` varchar(10) NOT NULL DEFAULT 'user' COMMENT 'admin / user',
  `ssc_status` tinyint NOT NULL DEFAULT '1' COMMENT '1 正常 0 停用',
  `ssc_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  `ssc_last_login_at` datetime DEFAULT NULL COMMENT '最近登录时间',
  PRIMARY KEY (`ssc_id`),
  UNIQUE KEY `uk_ssc_user_username` (`ssc_username`),
  KEY `idx_ssc_user_role` (`ssc_role`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ssc_user`
--

LOCK TABLES `ssc_user` WRITE;
/*!40000 ALTER TABLE `ssc_user` DISABLE KEYS */;
INSERT INTO `ssc_user` VALUES (1,'admin','1611f69d06132b5cde332515a326bf465b13c6a272929a5331f9120f7ab6e2e6','d5b4f41ea245f91816f24372bcffaca6','孙绍词','13800001111','24001010806@stu.neu.edu.cn','孙','admin',1,'2026-10-06 15:51:03','2026-12-07 13:46:30'),(2,'linxiaoman','e4006607765b37fc8ca78f5b13f92845381064adf71b29e994e6ce23f4993781','672e83fb8902e39d34c1167045222be5','林小满','13800002222','lin@example.com','林','user',1,'2026-11-07 15:51:03','2026-12-05 16:13:26'),(3,'chenyu','ca1cff23582ea1b338728e8bbaf4ffe2e00312d3cab15ed28736be7f770eed6f','f9cbdcce145f1e74f92f4023614aec73','陈屿','13800003333','chen@example.com','陈','user',1,'2026-11-19 15:51:03',NULL),(4,'zhouwei','f1e4a482fd1f863405e568c3862312ce9fd928d61dc8302cf8e9e9b0bfffd5c4','ed95b7a0d30fc5481b18beb9a28d728d','周未','13800004444','zhou@example.com','周','user',1,'2026-11-26 15:51:03',NULL),(5,'s13614980010','74a67f3697c17165a2b2e1dcc225728a7a2b499ee788bbbf23971dab356ba876','f8407980135a0fcb4f046f2abc5bd612','孙绍词','13614980010',NULL,'孙','user',1,'2026-12-05 18:02:52','2026-12-07 13:22:15'),(6,'heyan','05ec77f5516e6d6365afcbc8260b74441ae6221c6c06e058cde986d1a9fa4448','3d15cfd37f43b8bd8676d63d3a48be0b','何砚','13800005555','heyan@example.com','何','user',1,'2026-11-17 14:15:11',NULL),(7,'luyi','a1fe40d46c1ead2e0174c696391b07d29e71f20de3ea63e36108b4e364f9871b','d56b5e75a4bb526e07464b5763f985d5','陆一','13800006666','luyi@example.com','陆','user',1,'2026-11-22 14:15:11',NULL),(8,'qingqing','28d1e8ca92d118369d71f4c29bc165f1d67236caec7614c6e46736db6f45a07a','273f076d2200fe6cc580bfce7a6be981','秦青','13800007777','qing@example.com','秦','user',1,'2026-11-27 14:15:11',NULL);
/*!40000 ALTER TABLE `ssc_user` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed
