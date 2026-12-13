<!--
姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
文件职责：本项目开发规则（三级项目 · 漫行 City Guide），前端与后端所有改动均以此为准
-->

# AGENTS.md · 项目开发规则

> 本文件是本项目的唯一开发约定，后续所有代码改动都必须遵守。
> 姓名：孙绍词　学号：24001010806　时间：2026-12-07　大模型：DeepSeek-V4.1-Flash

## 一、项目结构与技术栈

- 前端：`frontend/` 目录
- 原生 HTML、CSS、JavaScript，**禁止使用任何第三方库、框架、CDN 链接**
- 目录结构：`frontend/` 下建立 `css/`、`js/`、`fonts/`、`images/` 子目录
  - `fonts/` 用于存放 iconfont 图标文件（如果有）。本项目图标为自绘 SVG 雪碧图，放在 `frontend/images/icons.svg`，`fonts/` 以 `.gitkeep` 占位保留
- 后端：`backend/` 目录，Node.js + Express，RESTful + MVC 风格
  - 所有接口以 `/api/` 为前缀
  - **端口固定为 8806**（806 为本人学号最后三位：24001010806 → 806 → 8806）
- 使用 `express.static` 托管 `frontend/` 静态资源目录
- 后端通过 `cors` 中间件开放全部跨域访问，本配置仅用于课程作业
- 后端依赖安装：预先将 npm 源切换为国内镜像
  ```
  npm config set registry https://registry.npmmirror.com
  ```
- 后端依赖安装：`npm i 包名`
- 数据库：MySQL（用户名 `root`，密码见 `backend/.env`）
- 数据库凭据写入 `backend/.env`，变量名固定为 `DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`（另含 `DB_PORT`、`PORT`、`LLM_*`）
  - **凭据不得出现在任何代码或本文件中**；`backend/.env` 必须加入 `.gitignore`
- 根据后端要求自行建立和修改数据库表，**每张表建立后插入至少 8 条有真实业务意义的测试数据**

## 二、命名与注释

- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）一律以 `ssc_` 开头
  - CSS：`ssc-card`、`ssc-card__title`、`ssc-btn--primary`（BEM，全小写短横线）
  - JS：`sscPlaceId`、`sscRenderList()`、`SSC_TOKEN_KEY`
  - 数据库：表名 `ssc_place`、`ssc_category`、`ssc_user`；字段名小写下划线并以 `ssc_` 开头，如 `ssc_place_id`、`ssc_category_id`
- 每个文件头部包含注释块：
  ```
  姓名：孙绍词 | 学号：24001010806 | 时间：yyyy-mm-dd | 大模型：DeepSeek-V4.1-Flash
  ```

## 三、记录文件（一律追加写入，禁止覆盖已有内容）

| 文件 | 记录时机 | 记录内容 |
| --- | --- | --- |
| `sunshaoci_prompt.md`（项目根目录） | 每次向 AI 发出开发指令后 | 时间 \| 提示词全文 \| 大模型名称 |
| `backend/ssc_interface.md` | 每次创建或修改接口后 | 接口路径 \| HTTP 方法 \| 请求参数（含示例）\| 响应格式（含 JSON 示例）\| 修改时间 |
| `backend/ssc_database.md` | 每次建表、改表或插入数据后 | 按执行顺序追加 SQL 语句（含测试数据 INSERT），仅凭此文件即可在新机器上完整重建数据库 |

- 统一 JSON 响应格式：
  ```json
  { "code": 0, "msg": "提示信息", "data": {} }
  ```
  `code = 0` 表示成功，非 0 表示失败（400 参数错误 / 401 未登录 / 403 无权限 / 404 不存在 / 409 冲突）

## 四、前端约定

- 服务器返回的数据和错误信息输出到浏览器控制台（`console.log` / `console.error`）
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；文件名包含 `detail` 的页面除外

## 五、其他既有约定（沿用）

- 缩进 2 空格；JS 单引号 + 模板字符串；语句结尾加分号；`'use strict'` + IIFE 作用域，不污染全局
- 事件统一 `addEventListener`，不使用 `onclick` 属性；异步统一 `async/await` + `try/catch`
- 用户输入渲染到页面前必须转义
- 提交信息遵循 Conventional Commits：`feat:` / `fix:` / `docs:` / `chore:`
- 不提交 `node_modules`、`.env*`、数据库运行时文件
