# 漫行 City Guide

一个面向杭州城市漫游的移动端网站：按「心情」而不是「热度」推荐去处，支持收藏、评论、AI 行程规划与后台内容管理。

- 作者：孙绍词（学号：24001010806）
- 课程：大连东软信息学院《高级网页设计I》三级项目
- 选题：导航（城市漫游指南）　端：移动端　后端路径：**A（真实后端 + 真实数据库）**
- 技术栈：原生 HTML5 + CSS3 + JavaScript（ES6+）／ Node.js + Express（RESTful + MVC）／ MySQL 8.0
- 前端不使用任何第三方库、框架与 CDN；后端依赖只有 `express`、`cors`、`mysql2`、`dotenv`

## 一、项目概况

| 项目 | 说明 |
| --- | --- |
| 前台页面 | 10 个（首页、列表、详情、搜索、登录、注册、个人中心、收藏、AI 行程、关于） |
| 后台页面 | 7 个（登录、仪表盘、地点、分类、用户、评论、数据库结构） |
| 接口 | 34 个（前台 16 个 / 后台 17 个 / 健康检查 1 个），统一响应 `{ code, msg, data }` |
| 数据库 | MySQL 8.0，7 张表（`ssc_category` / `ssc_place` / `ssc_user` / `ssc_favorite` / `ssc_comment` / `ssc_session` / `ssc_plan`），每表不少于 8 条测试数据 |
| 图表 | 后台仪表盘 3 个图表（柱状 / 折线 / 环形）用原生 SVG 手绘，不依赖图表库 |
| JavaScript 效果 | 11 个（轮播图、tab 选项卡、搜索过滤、滚动监听、本地存储、表单校验、分页加载、输入联想、收藏切换、加载提示、动效开关） |
| 动画 | 6 处（canvas 光斑、CSS animation、transition、首字下沉入场、弹窗进入、骨架屏微光） |
| LLM | 服务端调用聊天补全接口生成行程，未配置密钥时降级为本地推荐引擎 |

## 二、技术架构

```
浏览器（frontend/ 下 10 个前台页 + admin/ 下 7 个后台页）
   │  fetch + Bearer Token（统一 { code, msg, data }）
   ▼
Express 应用（backend/app.js，端口 8806，cors 开放跨域）
   │  routes/ → controllers/ → models/
   ▼
MySQL 8.0（ssc_navigation 库，7 张 ssc_ 前缀表，连接信息在 backend/.env）
   │
   └── services/sscAiService.js ──→ 大模型接口（密钥仅存在于服务端 .env）
```

- **MVC 分层**：`routes/` 只做路径映射；`controllers/` 处理参数与业务规则；`models/` 是唯一的数据访问出口；`config/db.js` 维护 mysql2 连接池。
- **鉴权**：登录成功后签发 7 天有效的随机 token，存 `ssc_session` 表；前端放 `localStorage`，请求头带 `Authorization: Bearer <token>`；后台接口额外校验 `ssc_role = admin`。
- **安全**：密码 `scrypt(password, salt)` 加盐入库，每人独立盐值，比较用 `timingSafeEqual`；登录与注册校验一次性图形验证码；所有 SQL 使用 `?` 占位符，分页数字先经白名单校验。
- **命名统一**：CSS 类名、JS 变量与函数、数据库表与字段全部 `ssc_` 前缀，见 `AGENTS.md`。
- **资源本地化**：图片与自绘 SVG 图标雪碧图（`frontend/images/icons.svg`，34 个 symbol）全部本地，项目内没有任何 CDN 引用。

## 三、本地运行

环境要求：Node.js ≥ 18、MySQL ≥ 8.0。

**Windows 上最快的两步（本机）**

```text
1. 双击 start-db.bat   → 看到「[OK] 3306 已就绪」
2. 双击 start.bat      → 浏览器自动打开 http://localhost:8806
```

`start-db.bat` 只负责拉起数据库，`start.bat` 负责拉起网站（首次会自动 `npm install`）。
`start.bat db` 直接打开后台数据库结构页。关闭这两个黑窗口不影响已启动的服务，
但重启电脑后要按上面顺序重来一遍。

**手工方式（换机器或改用系统 MySQL 时）**

```bash
# 0. 确认 MySQL 已启动（系统服务：net start mysql；便携版：见本节末尾）
# 1. 安装后端依赖（首次）
cd backend
npm config set registry https://registry.npmmirror.com
npm i

# 2. 配置数据库连接（复制模板后填密码）
#    backend/.env 里 DB_USER / DB_PASSWORD / DB_HOST / DB_NAME
#    该文件已被 .gitignore 排除，不会提交

# 3. 建库 + 导入测试数据
mysql -u root -p < backend/ssc_schema.sql
mysql -u root -p ssc_navigation < backend/ssc_seed.sql

# 4. 启动（端口固定 8806）
npm start
```

也可以直接双击根目录 `start.bat`：自动检测 Node、首次自动 `npm install`、启动服务并打开浏览器。

访问地址：

| 入口 | 地址 |
| --- | --- |
| 前台首页 | http://localhost:8806/index.html |
| 后台登录 | http://localhost:8806/admin/login.html |
| 数据库结构 | http://localhost:8806/admin/db.html |

> **本机 MySQL 说明**：项目开发机上的 MySQL 为 8.0.29 便携版（未注册为系统服务），
> 位于 `C:\Users\29118\WorkBuddy\tools\mysql829\mysql-8.0.29-winx64`，
> 开机后需要先启动它再启动后端，直接双击根目录的 `start-db.bat` 即可
> （脚本会探测 3306，已在运行就跳过；换机器时改脚本里的 `MYDIR`）。
>
> 等价的命令行方式（注意 `--tmpdir` 不能省，否则初始化与运行会因临时目录不可写失败）：
> ```bash
> cd C:\Users\29118\WorkBuddy\tools\mysql829\mysql-8.0.29-winx64
> bin\mysqld.exe --basedir=. --datadir=./data --tmpdir=./tmp --port=3306 ^
>   --character-set-server=utf8mb4 --collation-server=utf8mb4_general_ci
> ```
> 换到其他机器时，只要装好 MySQL 8.0、按第三节导入两个 SQL 脚本、把账号密码填进 `backend/.env` 即可，项目代码不用改。

演示账号（密码均为 `123456`，验证码按图片输入）：

| 账号 | 角色 | 用途 |
| --- | --- | --- |
| `linxiaoman` | 普通用户 | 前台收藏、评论、行程演示 |
| `admin` | 管理员 | 进入后台管理 |

### 可选：启用真实大模型

```bash
# backend/.env（已排除出版本库）
LLM_BASE_URL=https://api.deepseek.com/v1
LLM_API_KEY=你的密钥
LLM_MODEL=deepseek-chat
```

未配置密钥时，`POST /api/ai/plan` 自动使用本地推荐引擎，返回结构完全一致（`source: local`），页面功能不受影响。

### 查看数据库表结构

启动后访问 `http://localhost:8806/admin/db.html`（用 `admin / 123456` 登录），
左侧列出 7 张表，点表名即可查看字段定义、索引、行数与完整建表语句，数据由 `GET /api/admin/db/schema` 从 `information_schema` 实时读取，只读。

命令行同样可以核对：

```bash
mysql -u root -p -e "USE ssc_navigation; SHOW TABLES; DESC ssc_place;"
```

### 手机访问（演示用）

1. 电脑和手机连**同一个 WiFi**
2. 启动后端后，控制台会打印 `手机访问（同一 WiFi）：http://<IP>:8806`
3. 手机浏览器输入该地址即可

打不开时按顺序排查：

| 现象 | 处理 |
| --- | --- |
| 一直转圈、连接超时 | 确认同一 WiFi；确认后端窗口没有关闭 |
| 提示拒绝连接 | Windows 防火墙未放行端口，添加入站规则（TCP 8806，任意配置文件） |
| 同一 WiFi 仍不通 | 校园网 / 公共 WiFi 可能开启「客户端隔离」，改用手机热点后按新 IP 访问 |
| 页面能开但接口报错 | 访问到了别的服务，检查地址端口是否为 8806 |

### 启动方式错了会出现什么

项目由「Express 静态托管 + 接口」同一进程提供，接口用相对路径 `/api/...` 请求。
如果不是通过 `npm start` 打开的，会出现这些症状：

| 打开方式 | 现象 |
| --- | --- |
| 双击 `.html`（`file://`） | 顶部红条提示 `file://` 方式打开；列表/推荐全部加载失败 |
| 编辑器预览、静态服务器（Live Server、`python -m http.server`） | 样式正常但 `/api/*` 返回 404，提示「这个地址没有后端服务」 |
| 后端没启动 | 提示「访问 /api/health 失败，后端服务没有运行」 |
| MySQL 没启动 | 接口返回 `code: 500`，控制台打印数据库连接失败与配置检查提示 |

页面顶部会自动出现红色诊断条说明原因与处理方法。

## 四、目录结构

```text
navigation/
├── AGENTS.md                       # 开发规则（结构 / 命名 / 记录文件 / 响应格式）
├── README.md                       # 本文件
├── start-db.bat                    # 启动本机便携版 MySQL（3306）
├── start.bat                       # Windows 一键启动网站（8806）
├── deploy/                         # 发布到云服务器
│   ├── DEPLOY.md                   # 部署指南（三种方式对比 + 步骤 + 排错）
│   ├── setup-ubuntu.sh             # Ubuntu 一键部署（Node + MySQL + pm2）
│   └── nginx-city-guide.conf       # 80 端口反代与 HTTPS 配置
├── sunshaoci_prompt.md             # 提示词记录（追加写入）
├── 24001010806-孙绍词-项目报告.docx / .pdf
├── frontend/
│   ├── index.html  list.html  detail.html  search.html
│   ├── login.html  register.html  profile.html  favorites.html  plan.html  about.html
│   ├── css/ssc.css          # 全站唯一外部样式（1–9 编号分节）
│   ├── js/
│   │   ├── api.js                  # fetch 封装 / token / 统一异常
│   │   ├── common.js               # 公共工具 / 滚动 / 懒加载 / 诊断条
│   │   ├── home.js list.js detail.js search.js login.js register.js
│   │   ├── profile.js favorites.js plan.js
│   │   └── admin/                  # common dashboard place category user comment db
│   ├── admin/                      # 7 个后台页面
│   ├── images/                     # 12 张配图 + icons.svg + logo.svg
│   └── fonts/                      # iconfont 占位（本项目用 SVG 雪碧图）
├── backend/
│   ├── app.js                      # 入口：cors / json / 静态托管 / 路由挂载
│   ├── config/env.js  config/db.js  # 环境变量与连接池
│   ├── routes/                     # sscPublicRoutes / sscAdminRoutes
│   ├── controllers/                # public / auth / interaction / plan / admin
│   ├── models/                     # 7 张表各一个 model
│   ├── middleware/                 # sscAuth（登录与管理员）/ sscError
│   ├── services/sscAiService.js    # LLM 调用 + 本地推荐引擎
│   ├── utils/                      # 响应格式 / 参数校验 / 行转换 / 验证码 / 哈希
│   ├── ssc_schema.sql              # MySQL 建库建表
│   ├── ssc_seed.sql                # 测试数据（每表 ≥ 8 条）
│   ├── ssc_database.md             # 数据库设计文档（DDL + INSERT 全量）
│   ├── ssc_interface.md            # 接口文档（34 个接口）
│   ├── .env.example                # 配置模板（真实 .env 不提交）
│   └── package.json
└── docs/screenshots/               # 报告配图来源
```

## 五、页面与接口

- 页面清单与说明见 `frontend/about.html` 与项目报告第二章。
- 接口清单、请求参数与响应示例见 `backend/ssc_interface.md`。
- 表结构、字段含义、关联关系与全部测试数据见 `backend/ssc_database.md`，对应脚本 `backend/ssc_schema.sql` + `backend/ssc_seed.sql`。

## 六、发布

项目使用 Git 管理版本，提交遵循 Conventional Commits（`feat:` / `fix:` / `docs:` / `chore:`）。

```bash
git log --oneline
```

远程仓库：<https://gitee.com/sun-shaoci/advanced-web-design>（本项目在 **`navigation` 分支**，
`master` / `main` 分支上是同仓库其他课程作业，互不影响）

```bash
# 拉取本项目
git clone -b navigation https://gitee.com/sun-shaoci/advanced-web-design.git
```

演示视频链接见项目报告「发布地址」一栏。

**让别人从自己的电脑打开**：本项目是真实后端 + MySQL，不能放静态托管。部署到云服务器的完整步骤见
`deploy/DEPLOY.md`，服务器上执行一条命令即可：

```bash
export DB_PASS='自定义的数据库密码'
curl -fsSL https://gitee.com/sun-shaoci/advanced-web-design/raw/navigation/deploy/setup-ubuntu.sh -o /tmp/setup.sh
bash /tmp/setup.sh
```

临时演示（电脑需开机）可用 cpolar / 花生壳把 8806 映射到公网，见 `deploy/DEPLOY.md` 第三节。

## 七、说明

- 页面所有文字均由 HTML 与 CSS 实现，未使用带文字的截图充当页面内容。
- 配图为项目本地图片素材（统一裁切压缩，单张约 120KB）。
- 图标为自绘线性 SVG 雪碧图，全站使用 200 余处，非 CDN、非图标库。
