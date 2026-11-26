# 数据库记录

> 每次建表、改表或插入数据后，按执行顺序追加对应 SQL，仅凭本文件即可在新机器上完整重建数据库。

## 步骤 1：创建数据库（2026-11-19 14:05:00）

```sql
CREATE DATABASE IF NOT EXISTS sql004_db
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE sql004_db;
```

## 步骤 2：创建科技新闻表 wy_news（2026-11-19 14:05:00）

```sql
CREATE TABLE IF NOT EXISTS wy_news (
  wy_id           INT UNSIGNED  NOT NULL AUTO_INCREMENT COMMENT '新闻主键',
  wy_title        VARCHAR(120)  NOT NULL                COMMENT '新闻标题',
  wy_category     VARCHAR(30)   NOT NULL DEFAULT '科技' COMMENT '新闻分类',
  wy_summary      VARCHAR(500)  NOT NULL                COMMENT '新闻摘要',
  wy_source       VARCHAR(60)   NOT NULL                COMMENT '来源媒体',
  wy_author       VARCHAR(40)   NOT NULL                COMMENT '作者',
  wy_publish_time DATETIME      NOT NULL                COMMENT '发布时间',
  wy_views        INT UNSIGNED  NOT NULL DEFAULT 0      COMMENT '阅读量',
  wy_url          VARCHAR(255)  DEFAULT NULL            COMMENT '原文链接',
  wy_created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '入库时间',
  PRIMARY KEY (wy_id),
  KEY idx_wy_publish_time (wy_publish_time),
  KEY idx_wy_category (wy_category)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COMMENT = '科技新闻表';
```

## 步骤 3：插入 10 条测试数据（2026-11-19 14:05:00）

```sql
INSERT INTO wy_news
  (wy_title, wy_category, wy_summary, wy_source, wy_author, wy_publish_time, wy_views, wy_url)
VALUES
  ('国产开源大模型发布新一代推理版本，长文本能力显著提升', '人工智能',
   '新版本将上下文窗口扩展至 128 万字符，在中文长文档问答与代码生成任务上均有提升，权重已在开源社区发布。',
   '科技日报', '李承泽', '2026-11-18 09:20:00', 18620, 'https://www.stdaily.com/'),
  ('我国首条 6G 试验网在雄安完成端到端验证', '通信',
   '试验网覆盖雄安新区核心区域，单用户峰值速率达到 100 Gbps，为 6G 关键技术指标验证提供实测数据。',
   '新华社', '王梓涵', '2026-11-17 14:05:00', 24310, 'http://www.news.cn/'),
  ('可重复使用运载火箭完成第十次回收任务', '航天',
   '火箭一子级在预定海域精准回收，复用次数刷新国内纪录，单次发射成本较首飞下降逾六成。',
   '中国航天报', '陈立衡', '2026-11-16 20:30:00', 31280, 'http://www.spacechina.com/'),
  ('新一代国产 GPU 量产，单卡算力提升 40%', '芯片',
   '新架构支持 FP8 混合精度计算，配套软件栈同步升级，已有多家云服务商完成适配测试。',
   '中国电子报', '赵启明', '2026-11-15 10:10:00', 15740, 'https://www.cena.com.cn/'),
  ('固态电池装车测试里程突破 10 万公里', '新能源',
   '测试车队在高温与高寒环境下累计行驶超 10 万公里，电池容量保持率仍在 92% 以上。',
   '人民日报', '周雨桐', '2026-11-14 16:40:00', 20560, 'http://www.people.com.cn/'),
  ('量子计算机实现 500 比特纠错实验', '量子科技',
   '研究团队采用表面码方案，将逻辑量子比特错误率降低一个数量级，为容错量子计算奠定基础。',
   '中国科学报', '孙博文', '2026-11-13 11:25:00', 9860, 'https://www.cas.cn/'),
  ('开源鸿蒙设备装机量突破 10 亿台', '操作系统',
   '生态伙伴数量超过 2000 家，覆盖手机、平板、车机与工业终端等多类设备。',
   '科技日报', '吴思远', '2026-11-12 09:00:00', 27450, 'https://www.stdaily.com/'),
  ('国产手术机器人完成首例远程跨省手术', '医疗科技',
   '主刀医生在 1200 公里外操作机械臂，为患者完成胆囊切除，全程网络时延低于 30 毫秒。',
   '健康报', '郑雅雯', '2026-11-11 15:15:00', 13420, 'https://www.jkb.com.cn/'),
  ('AI 辅助新药研发项目进入临床二期', '生物科技',
   '候选分子由大模型在 6 个月内筛选完成，较传统流程缩短近两年，二期试验已启动患者入组。',
   '中国医药报', '冯启航', '2026-11-10 08:50:00', 11280, 'https://www.cnpharm.com/'),
  ('全国一体化算力网新增 8 个枢纽节点', '基础设施',
   '新增节点重点面向中西部，跨区域调度时延进一步降低，绿色算力占比提升至 65%。',
   '经济日报', '许子墨', '2026-11-09 17:45:00', 8970, 'http://www.ce.cn/');
```

## 步骤 4：校验数据量（2026-11-19 14:05:00）

```sql
SELECT COUNT(*) AS total FROM wy_news;
-- 预期结果：10
```

## 步骤 5：重建表 wy_news（调整字段：去掉分类/作者/阅读量/原文链接，新增正文与封面图，2026-11-19 14:35:00）

```sql
USE sql004_db;

DROP TABLE IF EXISTS wy_news;

CREATE TABLE wy_news (
  wy_id           INT UNSIGNED  NOT NULL AUTO_INCREMENT COMMENT '新闻主键',
  wy_title        VARCHAR(150)  NOT NULL                COMMENT '新闻标题',
  wy_summary      VARCHAR(300)  NOT NULL                COMMENT '新闻摘要',
  wy_content      TEXT          NOT NULL                COMMENT '新闻正文',
  wy_source       VARCHAR(60)   NOT NULL                COMMENT '来源媒体',
  wy_publish_time DATETIME      NOT NULL                COMMENT '发布时间',
  wy_cover_img    VARCHAR(500)  DEFAULT NULL            COMMENT '封面图地址',
  PRIMARY KEY (wy_id),
  KEY idx_wy_publish_time (wy_publish_time)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COMMENT = '科技新闻表';
```

## 步骤 6：插入 10 条科技新闻测试数据（2026-11-19 14:35:00）

```sql
INSERT INTO wy_news
  (wy_title, wy_summary, wy_content, wy_source, wy_publish_time, wy_cover_img)
VALUES
  ('国产开源大模型发布新一代推理版本，长文本能力显著提升',
   '新版本将上下文窗口扩展至 128 万字符，中文长文档问答与代码生成任务均有明显提升，模型权重已在开源社区发布。',
   '国内团队今日开源了新一代推理模型，上下文窗口由 32 万字符扩展至 128 万字符。官方测试显示，在中文长文档问答、法律条款比对与多文件代码生成三类任务上，准确率分别提升 11.4%、9.8% 和 13.2%。团队同时发布了量化版本，可在单张消费级显卡上运行，权重已上传至开源社区，商用许可允许二次分发。',
   '科技日报', '2026-11-18 09:20:00',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=futuristic%20AI%20data%20center%20with%20glowing%20servers%2C%20realistic%20photo&image_size=landscape_4_3'),
  ('我国首条 6G 试验网在雄安完成端到端验证',
   '试验网覆盖雄安新区核心区域，单用户峰值速率达到 100 Gbps，为 6G 关键技术指标提供实测数据。',
   '试验网由多家单位联合建设，覆盖雄安新区核心城区约 30 平方公里，部署基站 120 余个。现场测试中，单用户峰值下行速率达到 100 Gbps，端到端时延低于 0.1 毫秒。项目组表示，后续将围绕通感一体、空天地一体等场景扩展验证范围，为 6G 国际标准制定积累数据。',
   '新华社', '2026-11-17 14:05:00',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=6G%20communication%20tower%20at%20night%20city%2C%20photorealistic&image_size=landscape_4_3'),
  ('可重复使用运载火箭完成第十次回收任务',
   '火箭一子级在预定海域精准回收，复用次数刷新国内纪录，单次发射成本较首飞下降逾六成。',
   '本次任务中，火箭一子级在完成分离后按预定程序返回，于海上平台实现精准软着陆，落点偏差小于 30 米。该子级已累计执行十次飞行任务，检测结果显示发动机与结构件状态良好。研制方表示，随着复用次数提升与检测流程优化，单次发射成本较首飞已下降六成以上。',
   '中国航天报', '2026-11-16 20:30:00',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=reusable%20rocket%20landing%20on%20sea%20platform%2C%20dramatic%20photo&image_size=landscape_4_3'),
  ('新一代国产 GPU 量产，单卡算力提升 40%',
   '新架构支持 FP8 混合精度计算，配套软件栈同步升级，已有多家云服务商完成适配测试。',
   '新一代 GPU 采用 5 纳米工艺，单卡 FP16 算力较上一代提升 40%，显存带宽提升至 3.2 TB/s，并原生支持 FP8 混合精度计算。配套编译器与算子库同步升级，主流深度学习框架已完成适配。目前多家云服务商已开始小批量部署，用于大模型推理与科学计算场景。',
   '中国电子报', '2026-11-15 10:10:00',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=computer%20chip%20GPU%20close%20up%20macro%2C%20high%20tech&image_size=landscape_4_3'),
  ('固态电池装车测试里程突破 10 万公里',
   '测试车队在高温与高寒环境下累计行驶超 10 万公里，电池容量保持率仍在 92% 以上。',
   '测试车队由 20 台纯电车型组成，分别在吐鲁番高温、黑河高寒以及高原环境下开展实车路测，累计里程突破 10 万公里。拆解检测显示，电芯容量保持率仍在 92% 以上，快充循环 1500 次后内阻增幅低于 8%。项目负责人表示，量产版本将优先搭载于中高端车型。',
   '人民日报', '2026-11-14 16:40:00',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=solid%20state%20battery%20module%20in%20electric%20car%2C%20realistic&image_size=landscape_4_3'),
  ('量子计算机实现 500 比特纠错实验',
   '研究团队采用表面码方案，将逻辑量子比特错误率降低一个数量级，为容错量子计算奠定基础。',
   '研究团队在超导量子平台上实现了 500 个物理比特的表面码纠错实验，逻辑量子比特错误率较物理比特降低约一个数量级，纠错循环次数超过 10 万次。论文指出，该结果为构建可扩展的容错量子计算机提供了关键实验依据，下一步将验证多逻辑比特间的纠缠操作。',
   '中国科学报', '2026-11-13 11:25:00',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=quantum%20computer%20dilution%20refrigerator%20laboratory%2C%20photo&image_size=landscape_4_3'),
  ('开源鸿蒙设备装机量突破 10 亿台',
   '生态伙伴数量超过 2000 家，覆盖手机、平板、车机与工业终端等多类设备。',
   '开放原子开源基金会公布的最新数据显示，开源鸿蒙设备装机量已突破 10 亿台，生态伙伴超过 2000 家。除手机、平板等消费电子外，车机、工业控制终端与电力设备的装机占比明显上升。基金会表示，明年将重点推进跨设备协同与原生应用开发工具链完善。',
   '科技日报', '2026-11-12 09:00:00',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smart%20devices%20ecosystem%20smartphone%20car%20tablet%2C%20modern%20photo&image_size=landscape_4_3'),
  ('国产手术机器人完成首例远程跨省手术',
   '主刀医生在 1200 公里外操作机械臂，为患者完成胆囊切除，全程网络时延低于 30 毫秒。',
   '手术由北京的主刀医生通过 5G 专网远程操作，患者位于 1200 公里外的省级医院。机械臂完成胆囊切除与缝合，术中出血量不足 20 毫升，全程网络时延稳定在 30 毫秒以内。专家表示，远程手术有助于优质医疗资源下沉，但仍需完善应急与责任划分机制。',
   '健康报', '2026-11-11 15:15:00',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=robotic%20surgery%20arm%20in%20operating%20room%2C%20clean%20photo&image_size=landscape_4_3'),
  ('AI 辅助新药研发项目进入临床二期',
   '候选分子由大模型在 6 个月内筛选完成，较传统流程缩短近两年，二期试验已启动患者入组。',
   '研发团队利用大模型对超过 10 亿个化合物进行虚拟筛选与成药性预测，仅用 6 个月即确定候选分子，较传统流程缩短近两年。该分子已通过一期安全性评估，二期临床试验启动患者入组，主要终点为 12 周内的病灶缓解率。',
   '中国医药报', '2026-11-10 08:50:00',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=molecular%20structure%20visualization%20in%20lab%2C%20blue%20glow&image_size=landscape_4_3'),
  ('全国一体化算力网新增 8 个枢纽节点',
   '新增节点重点面向中西部，跨区域调度时延进一步降低，绿色算力占比提升至 65%。',
   '国家算力枢纽体系新增 8 个节点，重点布局中西部地区，依托当地清洁能源优势建设绿色数据中心。调度平台数据显示，跨区域算力调度时延较此前降低约 18%，全网绿色算力占比提升至 65%。相关部门表示，将完善算力交易与计量结算机制。',
   '经济日报', '2026-11-09 17:45:00',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=data%20center%20building%20with%20wind%20turbines%2C%20green%20energy%2C%20photo&image_size=landscape_4_3');
```

## 步骤 7：校验数据量（2026-11-19 14:35:00）

```sql
SELECT COUNT(*) AS total FROM wy_news;
-- 预期结果：10
```

## 步骤 8：创建图文表 wy_gallery（2026-11-19 15:20:00）

```sql
USE sql004_db;

DROP TABLE IF EXISTS wy_gallery;

CREATE TABLE wy_gallery (
  wy_id           INT UNSIGNED  NOT NULL AUTO_INCREMENT COMMENT '图文主键',
  wy_title        VARCHAR(100)  NOT NULL                COMMENT '图文标题',
  wy_desc         VARCHAR(300)  NOT NULL                COMMENT '图文简介',
  wy_image        VARCHAR(500)  NOT NULL                COMMENT '图片地址',
  wy_tag          VARCHAR(30)   NOT NULL                COMMENT '图文标签',
  wy_publish_time DATETIME      NOT NULL                COMMENT '发布时间',
  PRIMARY KEY (wy_id),
  KEY idx_wy_gallery_time (wy_publish_time),
  KEY idx_wy_gallery_tag (wy_tag)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COMMENT = '图文列表表';
```

## 步骤 9：插入 10 条图文测试数据（2026-11-19 15:20:00）

```sql
INSERT INTO wy_gallery
  (wy_title, wy_desc, wy_image, wy_tag, wy_publish_time)
VALUES
  ('智慧城市：城市运行有了“数字孪生”',
   '城市管理平台把交通、管网、能耗数据汇聚到一张三维地图上，重点路段的拥堵预警提前量从 5 分钟提升到 20 分钟。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smart%20city%20skyline%20at%20sunset%2C%20photorealistic&image_size=landscape_4_3',
   '智慧城市', '2026-11-18 10:00:00'),
  ('机器人走进实验室：7×24 小时无人实验',
   '材料实验室引入协作机器人后，样品配料、称量与送检全部自动化，单日实验通量提升 3 倍，实验记录可完整追溯。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=AI%20robot%20arm%20working%20in%20modern%20laboratory%2C%20realistic&image_size=landscape_4_3',
   '人工智能', '2026-11-17 15:30:00'),
  ('空间站的一天：从日出到日落的 16 次穿越',
   '空间站每 90 分钟绕地球一圈，航天员一天能看到 16 次日出。舱内实验机柜持续开展微重力材料与生命科学实验。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=space%20station%20orbiting%20earth%20at%20sunrise%2C%20realistic&image_size=landscape_4_3',
   '航天', '2026-11-16 09:15:00'),
  ('走进量子实验室：接近绝对零度的“大冰箱”',
   '稀释制冷机把量子芯片冷却到 10 毫开尔文，比宇宙背景温度还低。层层屏蔽线缆让外界噪声无法干扰量子态。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=quantum%20computing%20laboratory%20with%20golden%20cryostat%2C%20photo&image_size=landscape_4_3',
   '量子科技', '2026-11-15 16:45:00'),
  ('充电 10 分钟续航 600 公里：超充站加速铺开',
   '新一代液冷超充桩单枪功率达到 600 千瓦，配合 800 伏高压平台车型，补能 10 分钟可增加约 600 公里续航。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=electric%20car%20charging%20station%20at%20night%2C%20neon%20lights&image_size=landscape_4_3',
   '新能源', '2026-11-14 11:20:00'),
  ('无人机配送常态化：山区也能“当日达”',
   '多条低空物流航线在山区县开通，单程 18 公里的配送时间由 1.5 小时缩短至 12 分钟，生鲜与药品率先受益。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=drone%20delivering%20package%20over%20mountain%20village%2C%20realistic&image_size=landscape_4_3',
   '低空经济', '2026-11-13 14:10:00'),
  ('液冷数据中心：把 PUE 压到 1.1 以下',
   '整机柜液冷方案让芯片热量直接由冷却液带走，机房 PUE 降至 1.08，同等算力下年耗电量下降约三成。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=data%20center%20server%20room%20with%20blue%20lights%2C%20realistic&image_size=landscape_4_3',
   '算力', '2026-11-12 08:40:00'),
  ('智慧温室：一部手机管理 300 亩农田',
   '温室里的传感器每 10 分钟回传温湿度与土壤数据，水肥一体化系统按需供给，节水 35%、节肥 28%。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smart%20greenhouse%20with%20rows%20of%20vegetables%20and%20sensors&image_size=landscape_4_3',
   '智慧农业', '2026-11-11 09:55:00'),
  ('手术机器人的“手”：0.1 毫米级的稳定',
   '机械臂可过滤医生手部的细微抖动，配合放大 10 倍的三维视野，让缝合精度稳定在 0.1 毫米级别。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=robotic%20surgery%20arm%20closeup%20in%20operating%20room%2C%20clean%20photo&image_size=landscape_4_3',
   '医疗科技', '2026-11-10 13:25:00'),
  ('海上风电：一台机组转动一城灯火',
   '单台 16 兆瓦海上风机满发时每小时可发电 1.6 万度，叶轮扫风面积相当于 7 个标准足球场。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=offshore%20wind%20farm%20at%20sunrise%20over%20sea%2C%20cinematic&image_size=landscape_4_3',
   '绿色能源', '2026-11-09 17:05:00');
```

## 步骤 10：校验数据量（2026-11-19 15:20:00）

```sql
SELECT COUNT(*) AS total FROM wy_gallery;
-- 预期结果：10
```

## 步骤 11：创建图文表 ssc_gallery（2026-11-19 15:45:00）

```sql
USE sql004_db;

DROP TABLE IF EXISTS ssc_gallery;

CREATE TABLE ssc_gallery (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '图文主键',
  title       VARCHAR(100) NOT NULL                COMMENT '图文标题',
  description VARCHAR(300) NOT NULL                COMMENT '图文描述',
  img_url     VARCHAR(500) NOT NULL                COMMENT '图片地址',
  category    VARCHAR(30)  NOT NULL                COMMENT '图文分类',
  create_time DATETIME     NOT NULL                COMMENT '发布时间',
  PRIMARY KEY (id),
  KEY idx_ssc_gallery_time (create_time)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COMMENT = '图文列表表';
```

## 步骤 12：插入 10 条图文测试数据（2026-11-19 15:45:00）

```sql
INSERT INTO ssc_gallery
  (title, description, img_url, category, create_time)
VALUES
  ('智慧城市：城市运行有了“数字孪生”',
   '城市管理平台把交通、管网、能耗数据汇聚到一张三维地图上，重点路段的拥堵预警提前量从 5 分钟提升到 20 分钟。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smart%20city%20skyline%20at%20sunset%2C%20photorealistic&image_size=landscape_4_3',
   '智慧城市', '2026-11-18 10:00:00'),
  ('机器人走进实验室：7×24 小时无人实验',
   '材料实验室引入协作机器人后，样品配料、称量与送检全部自动化，单日实验通量提升 3 倍，实验记录可完整追溯。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=AI%20robot%20arm%20working%20in%20modern%20laboratory%2C%20realistic&image_size=landscape_4_3',
   '人工智能', '2026-11-17 15:30:00'),
  ('空间站的一天：从日出到日落的 16 次穿越',
   '空间站每 90 分钟绕地球一圈，航天员一天能看到 16 次日出。舱内实验机柜持续开展微重力材料与生命科学实验。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=space%20station%20orbiting%20earth%20at%20sunrise%2C%20realistic&image_size=landscape_4_3',
   '航天', '2026-11-16 09:15:00'),
  ('走进量子实验室：接近绝对零度的“大冰箱”',
   '稀释制冷机把量子芯片冷却到 10 毫开尔文，比宇宙背景温度还低。层层屏蔽线缆让外界噪声无法干扰量子态。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=quantum%20computing%20laboratory%20with%20golden%20cryostat%2C%20photo&image_size=landscape_4_3',
   '量子科技', '2026-11-15 16:45:00'),
  ('充电 10 分钟续航 600 公里：超充站加速铺开',
   '新一代液冷超充桩单枪功率达到 600 千瓦，配合 800 伏高压平台车型，补能 10 分钟可增加约 600 公里续航。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=electric%20car%20charging%20station%20at%20night%2C%20neon%20lights&image_size=landscape_4_3',
   '新能源', '2026-11-14 11:20:00'),
  ('无人机配送常态化：山区也能“当日达”',
   '多条低空物流航线在山区县开通，单程 18 公里的配送时间由 1.5 小时缩短至 12 分钟，生鲜与药品率先受益。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=drone%20delivering%20package%20over%20mountain%20village%2C%20realistic&image_size=landscape_4_3',
   '低空经济', '2026-11-13 14:10:00'),
  ('液冷数据中心：把 PUE 压到 1.1 以下',
   '整机柜液冷方案让芯片热量直接由冷却液带走，机房 PUE 降至 1.08，同等算力下年耗电量下降约三成。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=data%20center%20server%20room%20with%20blue%20lights%2C%20realistic&image_size=landscape_4_3',
   '算力', '2026-11-12 08:40:00'),
  ('智慧温室：一部手机管理 300 亩农田',
   '温室里的传感器每 10 分钟回传温湿度与土壤数据，水肥一体化系统按需供给，节水 35%、节肥 28%。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smart%20greenhouse%20with%20rows%20of%20vegetables%20and%20sensors&image_size=landscape_4_3',
   '智慧农业', '2026-11-11 09:55:00'),
  ('手术机器人的“手”：0.1 毫米级的稳定',
   '机械臂可过滤医生手部的细微抖动，配合放大 10 倍的三维视野，让缝合精度稳定在 0.1 毫米级别。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=robotic%20surgery%20arm%20closeup%20in%20operating%20room%2C%20clean%20photo&image_size=landscape_4_3',
   '医疗科技', '2026-11-10 13:25:00'),
  ('海上风电：一台机组转动一城灯火',
   '单台 16 兆瓦海上风机满发时每小时可发电 1.6 万度，叶轮扫风面积相当于 7 个标准足球场。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=offshore%20wind%20farm%20at%20sunrise%20over%20sea%2C%20cinematic&image_size=landscape_4_3',
   '绿色能源', '2026-11-09 17:05:00');
```

## 步骤 13：校验数据量（2026-11-19 15:45:00）

```sql
SELECT COUNT(*) AS total FROM ssc_gallery;
-- 预期结果：10
```

## 步骤 14：创建知识库文档表 wy_kb_doc（2026-11-23 19:40:00）

```sql
CREATE TABLE IF NOT EXISTS wy_kb_doc (
  wy_id         INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '文档主键',
  wy_name       VARCHAR(180) NOT NULL                COMMENT '原始文件名',
  wy_type       VARCHAR(12)  NOT NULL                COMMENT '扩展名：txt/doc/docx/pdf/ppt/pptx',
  wy_size       INT UNSIGNED NOT NULL                COMMENT '文件字节数',
  wy_chars      INT UNSIGNED NOT NULL DEFAULT 0      COMMENT '解析出的字符数',
  wy_chunks     INT UNSIGNED NOT NULL DEFAULT 0      COMMENT '切片数量',
  wy_created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
  PRIMARY KEY (wy_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '知识库文档表';
```

## 步骤 15：创建知识库切片表 wy_kb_chunk（2026-11-23 19:40:00）

```sql
CREATE TABLE IF NOT EXISTS wy_kb_chunk (
  wy_id      INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '切片主键',
  wy_doc_id  INT UNSIGNED NOT NULL                COMMENT '所属文档 wy_kb_doc.wy_id',
  wy_seq     INT UNSIGNED NOT NULL                COMMENT '切片序号，从 1 开始',
  wy_content TEXT NOT NULL                        COMMENT '切片文本内容',
  PRIMARY KEY (wy_id),
  KEY idx_wy_doc (wy_doc_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '知识库切片表';
```
