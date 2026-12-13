# ssc_interface.md · 接口文档

> 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

> 记录方式：本文件只追加、不覆盖。每次创建或修改接口，在文件末尾追加一条记录，
> 字段固定为「接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间」。

---

## 一、通用约定

| 项 | 约定 |
| --- | --- |
| 基础地址 | `http://localhost:8806`（端口固定，取学号后三位 806 前加 8） |
| 接口前缀 | 全部以 `/api/` 开头；后台接口以 `/api/admin/` 开头 |
| 数据格式 | 请求体 `application/json`；响应 `application/json; charset=utf-8` |
| 统一响应 | `{ "code": 0, "msg": "提示信息", "data": {...} }` |
| 状态码含义 | `0` 成功；`400` 参数错误；`401` 未登录或登录失效；`403` 无权限；`404` 不存在；`409` 冲突（重名）；`413` 请求体过大 |
| 分页参数 | `page` 从 1 起（默认 1）；`size` 每页条数（默认 6，最大 50） |
| 分页响应 | `{ "total": 总数, "page": 页码, "size": 每页条数, "hasMore": 是否还有下一页, "list": [...] }` |
| 鉴权 | 需登录的接口在请求头带 `Authorization: Bearer <token>`；后台接口还要求 `ssc_role = 'admin'` |
| 时间格式 | `YYYY-MM-DD HH:mm:ss`（MySQL DATETIME） |
| 跨域 | `cors` 中间件开放全部来源，仅用于课程作业 |
| 静态资源 | `express.static` 托管 `frontend/`，页面与接口同端口，无需单独起前端服务 |

### 接口一览（34 个）

| # | 路径 | 方法 | 鉴权 | 说明 |
| --- | --- | --- | --- | --- |
| 1 | `/api/health` | GET | 否 | 健康检查，前端启动时探活 |
| 2 | `/api/category/list` | GET | 否 | 分类列表（含地点数） |
| 3 | `/api/place/list` | GET | 否 | 地点列表：分页 + 分类 + 关键词 + 排序 |
| 4 | `/api/place/detail` | GET | 否 | 地点详情 + 同类推荐 + 是否已收藏 |
| 5 | `/api/place/search` | GET | 否 | 关键词搜索（标题/标签/摘要） |
| 6 | `/api/place/recommend` | GET | 否 | 推荐地点（可排除当前地点） |
| 7 | `/api/captcha` | GET | 否 | 图形验证码（SVG） |
| 8 | `/api/user/register` | POST | 否 | 注册 |
| 9 | `/api/user/login` | POST | 否 | 登录（含管理员，返回角色） |
| 10 | `/api/user/logout` | POST | 是 | 退出登录 |
| 11 | `/api/user/profile` | GET | 是 | 个人资料 + 统计 |
| 12 | `/api/favorite/list` | GET | 是 | 我的收藏（分页） |
| 13 | `/api/favorite/toggle` | POST | 是 | 收藏 / 取消收藏 |
| 14 | `/api/comment/list` | GET | 否 | 某地点的评论（分页） |
| 15 | `/api/comment/add` | POST | 是 | 发表评论 |
| 16 | `/api/ai/plan` | POST | 否 | AI 生成行程（LLM + 本地兜底） |
| 17 | `/api/plan/list` | GET | 是 | 我的行程列表 |
| 18 | `/api/admin/stat/overview` | GET | 管理员 | 后台仪表盘统计 |
| 19 | `/api/admin/place/list` | GET | 管理员 | 地点管理列表 |
| 20 | `/api/admin/place` | POST | 管理员 | 新增地点 |
| 21 | `/api/admin/place/:id` | PUT | 管理员 | 修改地点 |
| 22 | `/api/admin/place/:id` | DELETE | 管理员 | 删除地点（连带收藏与评论） |
| 23 | `/api/admin/category/list` | GET | 管理员 | 分类管理列表 |
| 24 | `/api/admin/category` | POST | 管理员 | 新增分类 |
| 25 | `/api/admin/category/:id` | PUT | 管理员 | 修改分类 |
| 26 | `/api/admin/category/:id` | DELETE | 管理员 | 删除分类（有地点时拒绝） |
| 27 | `/api/admin/user/list` | GET | 管理员 | 用户管理列表 |
| 28 | `/api/admin/user` | POST | 管理员 | 新增用户 |
| 29 | `/api/admin/user/:id` | PUT | 管理员 | 修改用户 |
| 30 | `/api/admin/user/:id` | DELETE | 管理员 | 删除用户 |
| 31 | `/api/admin/comment/list` | GET | 管理员 | 评论管理列表（可按状态筛选） |
| 32 | `/api/admin/comment/:id` | PUT | 管理员 | 显示 / 隐藏评论 |
| 33 | `/api/admin/comment/:id` | DELETE | 管理员 | 删除评论 |
| 34 | `/api/admin/db/schema` | GET | 管理员 | 数据库结构（表 / 字段 / 索引 / 建表语句） |

---

## 二、接口详情

### 2.1 GET /api/health　健康检查

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/health` |
| HTTP 方法 | GET |
| 请求参数 | 无 |
| 鉴权 | 否 |
| 说明 | 前端 `common.js` 启动时调用；失败则在页面顶部显示「后端未启动」诊断条 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
GET http://localhost:8806/api/health
```

**响应示例**

```json
{ "code": 0, "msg": "ok", "data": { "status": "ok", "time": "2026/12/7 14:29:23", "db": "MySQL · ssc_navigation", "llm": "local-fallback" } }
```

---

### 2.2 GET /api/category/list　分类列表

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/category/list` |
| HTTP 方法 | GET |
| 请求参数 | 无 |
| 鉴权 | 否 |
| 说明 | 按 `ssc_sort_no` 升序；`place_count` 为该分类下已发布地点数 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
GET /api/category/list
```

**响应示例**

```json
{
  "code": 0, "msg": "ok",
  "data": {
    "total": 8,
    "list": [
      { "id": 1, "name": "湖山散步", "slug": "lake-hill", "icon": "icon-leaf", "color": "#2f6a5b", "summary": "环湖步道、山间小径与日落观景点，适合半天慢慢走。", "sort_no": 1, "place_count": 4 }
    ]
  }
}
```

---

### 2.3 GET /api/place/list　地点列表

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/place/list` |
| HTTP 方法 | GET |
| 请求参数 | `page` 页码（可选，默认 1）<br>`size` 每页条数（可选，默认 6，最大 50）<br>`categoryId` 分类 id（可选，0 或不传表示全部）<br>`kw` 关键词（可选，匹配标题/标签/摘要）<br>`sort` 排序：`recommend`（默认）/`rating`/`distance`/`newest` |
| 鉴权 | 否 |
| 说明 | 只返回 `ssc_status = 1` 的地点；`hasMore` 用于前台无限滚动 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
GET /api/place/list?page=1&size=6&categoryId=1&sort=rating
```

**响应示例**

```json
{
  "code": 0, "msg": "ok",
  "data": {
    "total": 14, "page": 1, "size": 3, "hasMore": true,
    "list": [
      { "id": 7, "title": "天目里美术馆", "subtitle": "混凝土与天光，一次安静的展览", "category_id": 3, "cover": "images/gallery.jpg", "district": "西湖区", "address": "天目山路 398 号", "distance_km": 4.6, "duration_min": 100, "rating": 4.9, "price_level": 1, "tags": "展览,建筑,天光", "summary": "清水混凝土的空间里开一扇天窗…" }
    ]
  }
}
```

---

### 2.4 GET /api/place/detail　地点详情

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/place/detail` |
| HTTP 方法 | GET |
| 请求参数 | `id` 地点 id（必填，正整数）<br>请求头 `Authorization`（可选）：带 token 时 `isFavorite` 按当前用户计算 |
| 鉴权 | 否（登录后返回收藏状态） |
| 说明 | 每次访问 `ssc_views + 1`；`related` 为同分类最多 3 条推荐；不存在返回 404 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
GET /api/place/detail?id=1
Authorization: Bearer 8591046be6c581eb96deab646eb2c845f4f5f832ffb17b37
```

**响应示例**

```json
{
  "code": 0, "msg": "ok",
  "data": {
    "place": {
      "id": 1, "title": "断桥晨雾", "subtitle": "六点二十分的西湖，只属于早起的人",
      "category_id": 1, "cover": "images/lake-dawn.jpg", "city": "杭州", "district": "西湖区",
      "address": "北山街断桥残雪", "distance_km": 1.2, "duration_min": 60, "rating": 4.9,
      "price_level": 0, "tags": "日出,环湖,摄影", "summary": "太阳还没翻过宝石山…",
      "content": "……", "tips": "……", "open_hours": "05:00-22:00",
      "views": 2140, "featured": 1, "status": 1,
      "created_at": "2026-09-05 15:51:03", "updated_at": "2026-12-05 15:51:03",
      "category_name": "湖山散步", "category_slug": "lake-hill", "category_icon": "icon-leaf",
      "isFavorite": false
    },
    "related": [ { "id": 3, "title": "九溪烟树", "cover": "images/stream.jpg", "rating": 4.7, "distance_km": 6.8 } ]
  }
}
```

---

### 2.5 GET /api/place/search　关键词搜索

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/place/search` |
| HTTP 方法 | GET |
| 请求参数 | `kw` 关键词（必填，1-30 字，缺失返回 400）<br>`page` / `size` 同列表接口 |
| 鉴权 | 否 |
| 说明 | 标题命中优先排序（`LIKE 'kw%'` 前置），其余为标签/摘要命中；关键词中的 `%` `_` 会被转义 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
GET /api/place/search?kw=咖啡&page=1&size=6
```

**响应示例**

```json
{
  "code": 0, "msg": "ok",
  "data": { "total": 3, "page": 1, "size": 6, "hasMore": false, "list": [ { "id": 5, "title": "有一间咖啡", "tags": "咖啡,手冲", "rating": 4.7 } ] }
}
```

**参数错误示例**

```json
{ "code": 400, "msg": "请输入搜索关键词", "data": null }
```

---

### 2.6 GET /api/place/recommend　推荐地点

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/place/recommend` |
| HTTP 方法 | GET |
| 请求参数 | `limit` 返回条数（可选，默认 6，1-20）<br>`excludeId` 排除的地点 id（可选，详情页「附近还有」用） |
| 鉴权 | 否 |
| 说明 | 按 `featured` → `rating` → `views` 排序 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
GET /api/place/recommend?limit=2&excludeId=1
```

**响应示例**

```json
{
  "code": 0, "msg": "ok",
  "data": { "list": [ { "id": 1, "title": "断桥晨雾", "cover": "images/lake-dawn.jpg", "rating": 4.9, "distance_km": 1.2, "tags": "日出,环湖,摄影", "category_name": "湖山散步" } ] }
}
```

---

### 2.7 GET /api/captcha　图形验证码

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/captcha` |
| HTTP 方法 | GET |
| 请求参数 | 无 |
| 鉴权 | 否 |
| 说明 | 返回 4 位字符的 SVG 图与 `captchaId`；验证码一次性，5 分钟过期，登录/注册时连同 `captchaId`、`captchaCode` 一起提交 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
GET /api/captcha
```

**响应示例**

```json
{ "code": 0, "msg": "ok", "data": { "captchaId": "d09d00720e5fefdc", "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"120\" height=\"50\">…</svg>", "expireSeconds": 300 } }
```

---

### 2.8 POST /api/user/register　注册

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/user/register` |
| HTTP 方法 | POST |
| 请求参数 | `username` 用户名（4-16 位字母数字下划线）<br>`password` 密码（6-20 位）<br>`phone` 手机号（11 位，可选）<br>`nickname` 昵称（可选，默认同用户名）<br>`email` 邮箱（可选）<br>`captchaId` + `captchaCode` 验证码（4 位字符，大写不敏感） |
| 鉴权 | 否 |
| 说明 | 密码用 `crypto.scryptSync` + 每用户独立盐值哈希后入库；用户名重复返回 409 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```json
POST /api/user/register
{ "username": "sunshaoci", "password": "123456", "phone": "13800002222", "nickname": "绍词", "email": "24001010806@stu.neu.edu.cn", "captchaId": "d09d00720e5fefdc", "captchaCode": "7K3F" }
```

**响应示例**

```json
{ "code": 0, "msg": "注册成功，请登录", "data": { "user": { "id": 9, "username": "sunshaoci", "nickname": "绍词", "role": "user", "createdAt": "2026-12-07 14:35:02" } } }
```

---

### 2.9 POST /api/user/login　登录

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/user/login` |
| HTTP 方法 | POST |
| 请求参数 | `username` 用户名<br>`password` 密码<br>`captchaId` + `captchaCode` 验证码（4 位字符，大写不敏感） |
| 鉴权 | 否 |
| 说明 | 成功后生成 24 字节随机 token 写入 `ssc_session`（7 天有效），返回 `role`；`role = admin` 的账号可访问 `/api/admin/*` |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```json
POST /api/user/login
{ "username": "admin", "password": "123456", "captchaId": "d09d00720e5fefdc", "captchaCode": "7K3F" }
```

**响应示例**

```json
{
  "code": 0, "msg": "登录成功",
  "data": {
    "token": "8591046be6c581eb96deab646eb2c845f4f5f832ffb17b37",
    "expiredAt": "2026-12-14 14:29:11",
    "user": { "id": 1, "username": "admin", "nickname": "孙绍词", "role": "admin" }
  }
}
```

**失败示例**

```json
{ "code": 400, "msg": "验证码已失效，请点击图片刷新", "data": null }
```

---

### 2.10 POST /api/user/logout　退出登录

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/user/logout` |
| HTTP 方法 | POST |
| 请求参数 | 无（token 从请求头取） |
| 鉴权 | 是 |
| 说明 | 删除 `ssc_session` 中对应 token 记录，前端同时清除 localStorage |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
POST /api/user/logout
Authorization: Bearer 8591046be6c581eb96deab646eb2c845f4f5f832ffb17b37
```

**响应示例**

```json
{ "code": 0, "msg": "已退出登录", "data": null }
```

---

### 2.11 GET /api/user/profile　个人资料

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/user/profile` |
| HTTP 方法 | GET |
| 请求参数 | 无（token 从请求头取） |
| 鉴权 | 是 |
| 说明 | `stat` 为收藏数、评论数、行程数 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
GET /api/user/profile
Authorization: Bearer 8591046be6c581eb96deab646eb2c845f4f5f832ffb17b37
```

**响应示例**

```json
{
  "code": 0, "msg": "ok",
  "data": {
    "user": { "id": 1, "username": "admin", "nickname": "孙绍词", "phone": "13800001111", "email": "24001010806@stu.neu.edu.cn", "avatarText": "孙", "role": "admin", "createdAt": "2026-10-06 15:51:03" },
    "stat": { "favorites": 1, "comments": 0, "plans": 0 }
  }
}
```

---

### 2.12 GET /api/favorite/list　我的收藏

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/favorite/list` |
| HTTP 方法 | GET |
| 请求参数 | `page` / `size` 分页 |
| 鉴权 | 是 |
| 说明 | 按收藏时间倒序，`favorite_id` 为收藏记录 id，`favorite_at` 为收藏时间 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
GET /api/favorite/list?page=1&size=2
Authorization: Bearer <token>
```

**响应示例**

```json
{
  "code": 0, "msg": "ok",
  "data": {
    "total": 1, "page": 1, "size": 2, "hasMore": false,
    "list": [ { "favorite_id": 17, "favorite_at": "2026-12-03 15:51:03", "id": 10, "title": "小河直街", "cover": "images/old-street.jpg", "district": "拱墅区", "rating": 4.8, "distance_km": 4.2 } ]
  }
}
```

---

### 2.13 POST /api/favorite/toggle　收藏 / 取消收藏

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/favorite/toggle` |
| HTTP 方法 | POST |
| 请求参数 | `placeId` 地点 id（必填） |
| 鉴权 | 是 |
| 说明 | 已收藏则删除、未收藏则插入，返回最新状态 `favorite`；`ssc_favorite` 上有 `(ssc_user_id, ssc_place_id)` 唯一约束 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```json
POST /api/favorite/toggle
Authorization: Bearer <token>
{ "placeId": 3 }
```

**响应示例**

```json
{ "code": 0, "msg": "已加入收藏", "data": { "favorite": true } }
```

---

### 2.14 GET /api/comment/list　评论列表

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/comment/list` |
| HTTP 方法 | GET |
| 请求参数 | `placeId` 地点 id（必填）<br>`page` / `size` 分页 |
| 鉴权 | 否 |
| 说明 | 只返回 `ssc_status = 1` 的评论，按时间倒序；`avatar_text` 为昵称首字 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
GET /api/comment/list?placeId=1&page=1&size=3
```

**响应示例**

```json
{
  "code": 0, "msg": "ok",
  "data": {
    "total": 3, "page": 1, "size": 3,
    "list": [ { "id": 3, "rating": 5, "content": "第一次看到西湖这么安静的样子，水面上什么都没有。", "created_at": "2026-12-04 15:51:03", "nickname": "周未", "avatar_text": "周" } ]
  }
}
```

---

### 2.15 POST /api/comment/add　发表评论

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/comment/add` |
| HTTP 方法 | POST |
| 请求参数 | `placeId` 地点 id（必填）<br>`rating` 评分 1-5（默认 5）<br>`content` 评论内容（5-200 字） |
| 鉴权 | 是 |
| 说明 | 同一用户对同一地点 24 小时内只允许一条，重复返回 409 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```json
POST /api/comment/add
Authorization: Bearer <token>
{ "placeId": 3, "rating": 5, "content": "傍晚的光很好，溪水声盖过了人声。" }
```

**响应示例**

```json
{ "code": 0, "msg": "评论已发布", "data": { "rating": 5, "content": "傍晚的光很好，溪水声盖过了人声。" } }
```

---

### 2.16 POST /api/ai/plan　AI 生成行程

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/ai/plan` |
| HTTP 方法 | POST |
| 请求参数 | `days` 天数（1-3，默认 1）<br>`preference` 偏好描述（可选，40 字内）<br>`party` 同行人（可选，如「一个人」「带娃」）<br>`budget` 预算（可选）<br>`pace` 节奏 `slow`/`normal`/`packed`（可选） |
| 鉴权 | 否（带 token 时把行程写入 `ssc_plan`） |
| 说明 | 服务端把候选地点清单交给大模型，`source = llm` 表示真实模型生成；密钥缺失、超时、JSON 非法、返回的 placeId 不在候选中时逐层兜底，最终用本地规则引擎生成，`source = local` |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```json
POST /api/ai/plan
{ "days": 1, "preference": "咖啡", "party": "一个人", "budget": 200, "pace": "slow" }
```

**响应示例**

```json
{
  "code": 0, "msg": "已由本地推荐引擎生成",
  "data": {
    "plan": {
      "source": "local",
      "title": "一个人的一日漫行",
      "summary": "按「随便走走」的偏好，从 14 个地点里挑出 3 个，按距离与评分排了顺序。",
      "days": [ { "day": 1, "theme": "湖山散步 · 艺文空间 · 夜色微醺", "items": [ { "placeId": 1, "title": "断桥晨雾", "time": "08:00", "duration": 60, "reason": "清晨人少，光线最好" } ] } ]
    }
  }
}
```

---

### 2.17 GET /api/plan/list　我的行程

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/plan/list` |
| HTTP 方法 | GET |
| 请求参数 | 无（token 从请求头取） |
| 鉴权 | 是 |
| 说明 | 返回当前用户的行程，按创建时间倒序；`ssc_content` 存行程 JSON |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
GET /api/plan/list
Authorization: Bearer <token>
```

**响应示例**

```json
{ "code": 0, "msg": "ok", "data": { "list": [ { "id": 8, "title": "雨天的三个屋檐", "days": 1, "source": "local", "created_at": "2026-12-05 15:51:03" } ] } }
```

---

### 2.18 GET /api/admin/stat/overview　后台统计

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/stat/overview` |
| HTTP 方法 | GET |
| 请求参数 | 无 |
| 鉴权 | 管理员 |
| 说明 | 真实 SQL 聚合：总量、分类分布、评分分布、近 7 天收藏/评论趋势、浏览 Top5、最新评论 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
GET /api/admin/stat/overview
Authorization: Bearer <admin token>
```

**响应示例**

```json
{
  "code": 0, "msg": "ok",
  "data": {
    "totals": { "places": 14, "categories": 8, "users": 8, "favorites": 17, "comments": 20, "views": 17516 },
    "categoryStats": [ { "name": "湖山散步", "value": 4 } ],
    "ratingDist": [ { "name": "5 星", "value": 13 }, { "name": "4 星", "value": 7 } ],
    "daily": [ { "label": "12-01", "favorites": 3, "comments": 2 } ],
    "topPlaces": [ { "title": "小河直街", "views": 2225, "rating": 4.8 } ],
    "recentComments": [ { "content": "讲解声音有点小…", "rating": 4, "created_at": "2026-12-05 15:51:03", "nickname": "陈屿", "place_title": "运河夜航" } ]
  }
}
```

---

### 2.19 GET /api/admin/place/list　地点管理列表

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/place/list` |
| HTTP 方法 | GET |
| 请求参数 | `page` / `size`（默认 10）<br>`kw` 关键词（可选，标题/地址/标签）<br>`categoryId` 分类（可选） |
| 鉴权 | 管理员 |
| 说明 | 与前台不同，返回全部状态（含隐藏）的地点 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
GET /api/admin/place/list?page=1&size=2&kw=湖
Authorization: Bearer <admin token>
```

**响应示例**

```json
{
  "code": 0, "msg": "ok",
  "data": { "total": 14, "page": 1, "size": 2, "list": [ { "id": 1, "title": "断桥晨雾", "category_id": 1, "district": "西湖区", "rating": 4.9, "status": 1 } ] }
}
```

---

### 2.20 POST /api/admin/place　新增地点

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/place` |
| HTTP 方法 | POST |
| 请求参数 | `title` 标题（必填）<br>`categoryId` 分类 id（必填）<br>`cover` 封面路径（必填）<br>`subtitle`/`district`/`address`/`tags`/`summary`/`content`/`tips`/`openHours` 文本<br>`distanceKm`/`durationMin`/`rating`/`priceLevel` 数值<br>`featured`/`status` 0 或 1 |
| 鉴权 | 管理员 |
| 说明 | 字段为小驼峰，入库转 `ssc_` 前缀列；缺标题或分类返回 400 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```json
POST /api/admin/place
Authorization: Bearer <admin token>
{ "title": "接口自测地点", "subtitle": "临时数据", "categoryId": 1, "cover": "images/lake-dawn.jpg", "district": "西湖区", "address": "测试路 1 号", "distanceKm": 1.5, "durationMin": 60, "rating": 4.5, "priceLevel": 1, "tags": "测试", "summary": "接口自测创建。", "content": "自测正文", "openHours": "全天", "featured": 1, "status": 1 }
```

**响应示例**

```json
{ "code": 0, "msg": "地点已新增", "data": { "id": 15 } }
```

---

### 2.21 PUT /api/admin/place/:id　修改地点

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/place/:id` |
| HTTP 方法 | PUT |
| 请求参数 | 路径参数 `id`；请求体同「新增地点」（整体覆盖，前端编辑弹窗会预填全部字段） |
| 鉴权 | 管理员 |
| 说明 | 先校验存在（否则 404），再校验必填项 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
PUT /api/admin/place/15
Authorization: Bearer <admin token>
{ "title": "接口自测地点（已改）", "categoryId": 1, "cover": "images/lake-dawn.jpg", "status": 1 }
```

**响应示例**

```json
{ "code": 0, "msg": "地点已更新", "data": { "id": 15 } }
```

---

### 2.22 DELETE /api/admin/place/:id　删除地点

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/place/:id` |
| HTTP 方法 | DELETE |
| 请求参数 | 路径参数 `id` |
| 鉴权 | 管理员 |
| 说明 | 同一事务内先删该地点的收藏与评论，再删地点 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
DELETE /api/admin/place/15
Authorization: Bearer <admin token>
```

**响应示例**

```json
{ "code": 0, "msg": "地点已删除（关联收藏与评论一并清除）", "data": { "id": 15 } }
```

---

### 2.23 GET /api/admin/category/list　分类管理列表

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/category/list` |
| HTTP 方法 | GET |
| 请求参数 | `page` / `size`（默认 20）<br>`kw` 关键词（可选） |
| 鉴权 | 管理员 |
| 说明 | 返回每类的 `place_count`，删除分类前用它判断是否被引用 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
GET /api/admin/category/list?page=1&size=20
Authorization: Bearer <admin token>
```

**响应示例**

```json
{ "code": 0, "msg": "ok", "data": { "total": 8, "page": 1, "size": 20, "list": [ { "id": 1, "name": "湖山散步", "slug": "lake-hill", "icon": "icon-leaf", "color": "#2f6a5b", "sort_no": 1, "place_count": 4 } ] } }
```

---

### 2.24 POST /api/admin/category　新增分类

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/category` |
| HTTP 方法 | POST |
| 请求参数 | `name` 名称（必填）<br>`slug` 英文标识（必填，唯一）<br>`icon` 图标 symbol id（默认 `icon-leaf`）<br>`color` 主题色（默认 `#2f6a5b`）<br>`summary` 描述、`sortNo` 排序 |
| 鉴权 | 管理员 |
| 说明 | `name` / `slug` 重复返回 409 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```json
POST /api/admin/category
Authorization: Bearer <admin token>
{ "name": "菜场早餐", "slug": "market-breakfast", "icon": "icon-cup", "color": "#c98a3f", "summary": "六点半开门的早点摊。", "sortNo": 9 }
```

**响应示例**

```json
{ "code": 0, "msg": "分类已新增", "data": { "id": 9 } }
```

---

### 2.25 PUT /api/admin/category/:id　修改分类

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/category/:id` |
| HTTP 方法 | PUT |
| 请求参数 | 路径参数 `id`；请求体同「新增分类」 |
| 鉴权 | 管理员 |
| 说明 | 不存在返回 404 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
PUT /api/admin/category/9
Authorization: Bearer <admin token>
{ "name": "菜场早餐", "slug": "market-breakfast", "icon": "icon-cup", "color": "#c98a3f", "sortNo": 9 }
```

**响应示例**

```json
{ "code": 0, "msg": "分类已更新", "data": { "id": 9 } }
```

---

### 2.26 DELETE /api/admin/category/:id　删除分类

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/category/:id` |
| HTTP 方法 | DELETE |
| 请求参数 | 路径参数 `id` |
| 鉴权 | 管理员 |
| 说明 | 该分类下仍有地点时返回 409，不允许删除 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
DELETE /api/admin/category/9
Authorization: Bearer <admin token>
```

**响应示例**

```json
{ "code": 0, "msg": "分类已删除", "data": { "id": 9 } }
```

---

### 2.27 GET /api/admin/user/list　用户管理列表

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/user/list` |
| HTTP 方法 | GET |
| 请求参数 | `page` / `size`<br>`kw` 关键词（用户名/昵称/手机号） |
| 鉴权 | 管理员 |
| 说明 | 返回 `favorite_count`、`comment_count` 便于判断活跃度；不返回密码与盐值 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
GET /api/admin/user/list?page=1&size=2&kw=admin
Authorization: Bearer <admin token>
```

**响应示例**

```json
{
  "code": 0, "msg": "ok",
  "data": { "total": 8, "page": 1, "size": 2, "list": [ { "id": 1, "username": "admin", "nickname": "孙绍词", "phone": "13800001111", "email": "24001010806@stu.neu.edu.cn", "avatar_text": "孙", "role": "admin", "status": 1, "created_at": "2026-10-06 15:51:03", "last_login_at": "2026-12-07 13:46:30", "favorite_count": 1, "comment_count": 0 } ] }
}
```

---

### 2.28 POST /api/admin/user　新增用户

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/user` |
| HTTP 方法 | POST |
| 请求参数 | `username`（必填）<br>`password`（必填，6-20 位）<br>`nickname`/`phone`/`email` 可选<br>`role` `user` 或 `admin` |
| 鉴权 | 管理员 |
| 说明 | 密码同样 scrypt + 盐值哈希；用户名重复 409 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```json
POST /api/admin/user
Authorization: Bearer <admin token>
{ "username": "tempuser", "password": "123456", "nickname": "临时账号", "role": "user" }
```

**响应示例**

```json
{ "code": 0, "msg": "用户已新增", "data": { "id": 9 } }
```

---

### 2.29 PUT /api/admin/user/:id　修改用户

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/user/:id` |
| HTTP 方法 | PUT |
| 请求参数 | 路径参数 `id`；请求体：`nickname`/`phone`/`email`/`role`/`status`，`password` 留空表示不改密码 |
| 鉴权 | 管理员 |
| 说明 | 连续 3 次操作同一账号时注意：改 `status = 0` 会使其登录态失效（会话查询带 `ssc_status = 1`） |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
PUT /api/admin/user/9
Authorization: Bearer <admin token>
{ "nickname": "临时账号（停用）", "role": "user", "status": 0 }
```

**响应示例**

```json
{ "code": 0, "msg": "用户已更新", "data": { "id": 9 } }
```

---

### 2.30 DELETE /api/admin/user/:id　删除用户

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/user/:id` |
| HTTP 方法 | DELETE |
| 请求参数 | 路径参数 `id` |
| 鉴权 | 管理员 |
| 说明 | 连带删除该用户的收藏、评论、会话与行程；不允许删除自己（返回 400） |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
DELETE /api/admin/user/9
Authorization: Bearer <admin token>
```

**响应示例**

```json
{ "code": 0, "msg": "用户已删除", "data": { "id": 9 } }
```

---

### 2.31 GET /api/admin/comment/list　评论管理列表

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/comment/list` |
| HTTP 方法 | GET |
| 请求参数 | `page` / `size`<br>`kw` 关键词（评论内容）<br>`status` `0` 或 `1`（可选，不传为全部） |
| 鉴权 | 管理员 |
| 说明 | 联表带出昵称与地点标题，便于审核 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
GET /api/admin/comment/list?page=1&size=2&status=1
Authorization: Bearer <admin token>
```

**响应示例**

```json
{
  "code": 0, "msg": "ok",
  "data": { "total": 20, "page": 1, "size": 2, "list": [ { "id": 18, "place_id": 12, "rating": 4, "content": "讲解声音有点小，坐在船舱后排听不太清。", "status": 1, "created_at": "2026-12-05 15:51:03", "nickname": "陈屿", "place_title": "运河夜航" } ] }
}
```

---

### 2.32 PUT /api/admin/comment/:id　显示 / 隐藏评论

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/comment/:id` |
| HTTP 方法 | PUT |
| 请求参数 | 路径参数 `id`；请求体 `status`（1 显示 / 0 隐藏） |
| 鉴权 | 管理员 |
| 说明 | 隐藏只是在 `ssc_status` 上打标，前台 `comment/list` 不再返回 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```json
PUT /api/admin/comment/18
Authorization: Bearer <admin token>
{ "status": 0 }
```

**响应示例**

```json
{ "code": 0, "msg": "评论已隐藏", "data": { "id": 18, "status": 0 } }
```

---

### 2.33 DELETE /api/admin/comment/:id　删除评论

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/comment/:id` |
| HTTP 方法 | DELETE |
| 请求参数 | 路径参数 `id` |
| 鉴权 | 管理员 |
| 说明 | 物理删除；不存在返回 404 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
DELETE /api/admin/comment/18
Authorization: Bearer <admin token>
```

**响应示例**

```json
{ "code": 0, "msg": "评论已删除", "data": { "id": 18 } }
```

---

### 2.34 GET /api/admin/db/schema　数据库结构

| 项 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/db/schema` |
| HTTP 方法 | GET |
| 请求参数 | 无 |
| 鉴权 | 管理员 |
| 说明 | 读 `information_schema`：每张 `ssc_` 表的注释、行数、大小、字段（类型/主键/非空/默认值/注释）、索引、建表语句；后台 `admin/db.html` 直接渲染，运行后即可查看建表结果 |
| 修改时间 | 2026-12-07 14:20 |

**请求示例**

```
GET /api/admin/db/schema
Authorization: Bearer <admin token>
```

**响应示例**

```json
{
  "code": 0, "msg": "ok",
  "data": {
    "file": "MySQL · ssc_navigation",
    "engine": "MySQL 8.0 / InnoDB",
    "size": 376832,
    "updated": "2026/12/7 14:29:44",
    "tables": [
      {
        "name": "ssc_category", "comment": "地点分类", "rows": 8, "size": 49152,
        "columns": [ { "cid": 1, "name": "ssc_id", "type": "int unsigned", "pk": true, "notnull": true, "dflt_value": null, "comment": "分类主键" } ],
        "indexes": [ { "name": "PRIMARY", "unique": true, "columns": ["ssc_id"] } ],
        "sql": "CREATE TABLE `ssc_category` ( … ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='地点分类'"
      }
    ]
  }
}
```

---

## 三、错误响应示例

| 场景 | 响应 |
| --- | --- |
| 参数缺失 | `{ "code": 400, "msg": "请输入搜索关键词", "data": null }` |
| 未登录 / token 过期 | `{ "code": 401, "msg": "未登录或登录状态已失效", "data": null }` |
| 非管理员访问后台接口 | `{ "code": 403, "msg": "没有操作权限", "data": null }` |
| 资源不存在 | `{ "code": 404, "msg": "地点不存在", "data": null }` |
| 唯一键冲突 | `{ "code": 409, "msg": "用户名已被占用", "data": null }` |
| 路由不存在 | `{ "code": 404, "msg": "接口不存在：GET /api/xxx", "data": null }` |
| 服务端异常 | `{ "code": 500, "msg": "服务器内部错误", "data": null }` |

## 四、记录（追加）

| 修改时间 | 接口路径 | 方法 | 变更说明 |
| --- | --- | --- | --- |
| 2026-12-07 13:40 | 全部 34 个接口 | — | 后端由 Node 内置 http + SQLite 迁移到 Express + MySQL 8.0；响应字段 `message` 改为 `msg`；表名与字段统一 `ssc_` 前缀 |
| 2026-12-07 14:20 | `/api/admin/db/schema` | GET | 新增：后台「数据库」页读取表结构，运行后可直接查看建表结果 |
