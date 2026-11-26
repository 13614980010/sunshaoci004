# 接口记录

> 每次创建或修改接口后，按执行顺序追加：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间

## 记录 1

- 接口路径：`/api/health`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "status": "up",
    "time": "2026-11-19T05:40:00.000Z"
  }
}
```

- 修改时间：2026-11-19 13:40:00

## 记录 2

- 接口路径：`/api/db/connect`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

```json
{
  "username": "root",
  "password": "L4"
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "user": "root",
    "version": "8.0.36",
    "database": null,
    "cost": 12
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "数据库连接失败：connect ECONNREFUSED 127.0.0.1:3306",
  "data": {
    "user": "root",
    "cost": 3
  }
}
```

- 说明：连接目标主机/端口取自 `.env` 的 `DB_HOST`、`DB_PORT`（默认 127.0.0.1:3306），
  用户名与密码来自请求体；连接建立后执行 `SELECT VERSION(), DATABASE()` 并立即关闭连接。
- 修改时间：2026-11-19 13:54:47

## 记录 3

- 接口路径：`/api/news`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "total": 10,
    "list": [
      {
        "wy_id": 1,
        "wy_title": "国产开源大模型发布新一代推理版本，长文本能力显著提升",
        "wy_category": "人工智能",
        "wy_summary": "新版本将上下文窗口扩展至 128 万字符……",
        "wy_source": "科技日报",
        "wy_author": "李承泽",
        "wy_publish_time": "2026-11-18T01:20:00.000Z",
        "wy_views": 18620,
        "wy_url": "https://www.stdaily.com/"
      }
    ]
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "查询失败：connect ECONNREFUSED 127.0.0.1:3306",
  "data": {
    "total": 0,
    "list": []
  }
}
```

- 说明：通过连接池 `wy_pool` 查询数据库表 `wy_news`，
  字段为 `wy_id / wy_title / wy_category / wy_summary / wy_source / wy_author /
  wy_publish_time / wy_views / wy_url`，按 `wy_publish_time` 倒序返回。
- 修改时间：2026-11-19 14:06:00

## 记录 4（修改记录 3 的返回字段）

- 接口路径：`/api/news`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "total": 10,
    "list": [
      {
        "wy_id": 1,
        "wy_title": "国产开源大模型发布新一代推理版本，长文本能力显著提升",
        "wy_summary": "新版本将上下文窗口扩展至 128 万字符，中文长文档问答与代码生成任务均有明显提升，模型权重已在开源社区发布。",
        "wy_content": "国内团队今日开源了新一代推理模型，上下文窗口由 32 万字符扩展至 128 万字符……",
        "wy_source": "科技日报",
        "wy_publish_time": "2026-11-18T01:20:00.000Z",
        "wy_cover_img": "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=...&image_size=landscape_4_3"
      }
    ]
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "查询失败：connect ECONNREFUSED 127.0.0.1:3306",
  "data": {
    "total": 0,
    "list": []
  }
}
```

- 说明：字段调整为 `wy_id / wy_title / wy_summary / wy_content / wy_source /
  wy_publish_time / wy_cover_img`，仍按 `wy_publish_time` 倒序返回全部新闻。
- 修改时间：2026-11-19 14:36:00

## 记录 5

- 接口路径：`/api/gallery`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "total": 10,
    "list": [
      {
        "wy_id": 1,
        "wy_title": "智慧城市：城市运行有了“数字孪生”",
        "wy_desc": "城市管理平台把交通、管网、能耗数据汇聚到一张三维地图上……",
        "wy_image": "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=...&image_size=landscape_4_3",
        "wy_tag": "智慧城市",
        "wy_publish_time": "2026-11-18T02:00:00.000Z"
      }
    ]
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "查询失败：connect ECONNREFUSED 127.0.0.1:3306",
  "data": {
    "total": 0,
    "list": []
  }
}
```

- 说明：通过连接池 `wy_pool` 查询图文表 `wy_gallery`，
  字段为 `wy_id / wy_title / wy_desc / wy_image / wy_tag / wy_publish_time`，
  按 `wy_publish_time` 倒序返回。
- 修改时间：2026-11-19 15:21:00

## 记录 6（修改记录 5 的数据表与返回字段）

- 接口路径：`/api/gallery`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "total": 10,
    "list": [
      {
        "id": 1,
        "title": "智慧城市：城市运行有了“数字孪生”",
        "description": "城市管理平台把交通、管网、能耗数据汇聚到一张三维地图上……",
        "img_url": "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=...&image_size=landscape_4_3",
        "category": "智慧城市",
        "create_time": "2026-11-18T02:00:00.000Z"
      }
    ]
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "查询失败：connect ECONNREFUSED 127.0.0.1:3306",
  "data": {
    "total": 0,
    "list": []
  }
}
```

- 说明：改为查询图文表 `ssc_gallery`，
  字段为 `id / title / description / img_url / category / create_time`，
  按 `create_time` 倒序返回。
- 修改时间：2026-11-19 15:46:00

## 记录 7

- 接口路径：`/api/chat`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

```json
{
  "messages": [
    { "role": "system", "content": "你是一个乐于助人的中文 AI 助手。" },
    { "role": "user", "content": "用一句话介绍你自己" }
  ]
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "回复成功",
  "data": {
    "reply": "我是一个来自阿里云的大规模语言模型，可以回答问题、创作文字……",
    "model": "Qwen/Qwen2.5-7B-Instruct",
    "usage": {
      "prompt_tokens": 36,
      "completion_tokens": 48,
      "total_tokens": 84
    }
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "AI 服务返回错误：Invalid token",
  "data": null
}
```

- 说明：服务端读取 `.env` 中的 `SILICONFLOW_API_KEY`、`SILICONFLOW_BASE_URL`、`CHAT_MODEL`，
  代理转发到硅基流动 `POST /chat/completions`（`temperature=0.7`，`max_tokens=1024`，超时 60 秒）；
  密钥只在服务端使用，不下发到前端。
- 修改时间：2026-11-23 13:35:00

## 记录 8（切换聊天模型）

- 接口路径：`/api/chat`
- HTTP 方法：`POST`
- 请求参数：与记录 7 相同，无变化
- 响应格式（成功，节选）：

```json
{
  "code": 0,
  "msg": "回复成功",
  "data": {
    "reply": "I am a helpful assistant designed to provide clear, accurate, and friendly support……",
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "usage": {
      "prompt_tokens": 17,
      "completion_tokens": 83,
      "total_tokens": 100
    }
  }
}
```

- 说明：`.env` 的 `CHAT_MODEL` 由 `Qwen/Qwen2.5-7B-Instruct` 改为 `deepseek-ai/DeepSeek-V4-Flash`，
  接口路径、参数、返回结构均未变化。
- 修改时间：2026-11-23 14:06:00

## 记录 9（在线客服）

- 接口路径：`/api/support`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

```json
{
  "messages": [
    { "role": "system", "content": "你是一名电商平台的在线客服助手。" },
    { "role": "user", "content": "订单多久发货？" }
  ]
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "回复成功",
  "data": {
    "reply": "您好，关于订单发货时间，通常会在您支付成功后 48 小时内安排发出……",
    "model": "qiniu/conatus-free",
    "usage": {
      "prompt_tokens": 17,
      "completion_tokens": 124,
      "total_tokens": 141
    }
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "客服服务返回错误：Invalid token",
  "data": { "status": 401 }
}
```

- 说明：服务端读取 `.env` 的 `QINIU_API_KEY`、`QINIU_BASE_URL`（默认 `https://api.qnaigc.com/v1`）、
  `QINIU_MODEL`（默认 `qiniu/conatus-free`），带 `Authorization: Bearer <Key>` 转发到上游
  `/chat/completions`，temperature 0.5、max_tokens 1024、超时 60 秒；密钥不下发到前端。
- 修改时间：2026-11-23 15:05:00

## 记录 10（AI 聊天改造为美食街客服 + 双平台切换）

- 接口路径：`/api/chat`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

```json
{
  "provider": "siliconflow",
  "messages": [
    { "role": "user", "content": "你们几点营业？" }
  ]
}
```

- 参数说明：
  - `provider`：可选，`siliconflow`（默认）或 `qiniu`；前端下拉框传值，后端据此选择 key/base/model。
  - `messages`：多轮历史，仅支持 user / assistant；前端传入的 system 消息会被丢弃，
    统一替换为后端固化的「中华美食街客服」提示词。
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "回复成功",
  "data": {
    "reply": "我们每天 10:30 开始营业，到晚上 22:30 结束，21:45 停止点单哦～法定节假日也正常营业，欢迎光临！",
    "provider": "siliconflow",
    "providerLabel": "硅基流动",
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "usage": { "prompt_tokens": 231, "completion_tokens": 46, "total_tokens": 277 }
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "七牛云返回错误：HTTP 429（响应为空或非 JSON）",
  "data": { "provider": "qiniu" }
}
```

- 说明：temperature 由 0.7 调整为 0.3，max_tokens 512；上游空响应或非 JSON 时不再抛异常，
  统一转为可读错误信息；七牛云免费模型并发限制较低，偶发 429 可重试。
- 修改时间：2026-11-23 16:10:00

## 记录 11（语音识别）

- 接口路径：`/api/asr`
- HTTP 方法：`POST`
- 请求参数（JSON Body，音频以 base64 传输）：

```json
{
  "audio": "UklGRiQAAABXQVZFZm10IBAAAAABAAEA...",
  "mime": "audio/wav"
}
```

- 参数说明：
  - `audio`：必填，音频文件的 base64 字符串（不含 `data:audio/wav;base64,` 前缀）。
  - `mime`：可选，默认 `audio/wav`；按 mime 推断扩展名，支持 wav / mp3 / webm / ogg。
  - 单个音频上限 10MB，超过直接返回错误。
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "识别成功",
  "data": {
    "text": "你好，欢迎光临中华美食街，我们每天10点半开始营业。",
    "model": "qwen-audio-3.0-asr-flash",
    "size": 284144,
    "usage": { "seconds": 6, "type": "duration" }
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "识别失败：no available channels for model Qwen-Audio-3.0-ASR-Flash",
  "data": { "status": 400 }
}
```

- 说明：服务端把 base64 还原为二进制，组装 `multipart/form-data`（`file` + `model`）转发到
  `{QINIU_BASE_URL}/audio/transcriptions`，模型取自 `.env` 的 `QINIU_ASR_MODEL`
  （`qwen-audio-3.0-asr-flash`，需全小写，大写会返回 `model_not_found`）；超时 60 秒，Key 不下发前端。
- 修改时间：2026-11-23 16:45:00

## 记录 12（语音客服：识别 + 回答一次完成）

- 接口路径：`/api/support/voice`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

```json
{
  "audio": "UklGRiQAAABXQVZFZm10IBAAAAABAAEA...",
  "mime": "audio/wav",
  "messages": [
    { "role": "user", "content": "你们运费怎么算？" },
    { "role": "assistant", "content": "满 39 元免运费哦～" }
  ]
}
```

- 参数说明：
  - `audio`：必填，音频 base64（不含 dataURL 前缀），上限 10MB。
  - `mime`：可选，默认 `audio/wav`，支持 wav / mp3 / webm / ogg。
  - `messages`：可选，上一轮对话历史（user / assistant），用于多轮上下文；
    未带 system 时由服务端补默认客服提示词。
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "识别并回复成功",
  "data": {
    "text": "你好，欢迎光临中华美食街，我们每天10点半开始营业。",
    "reply": "您好，欢迎光临！我是在线客服小二，很高兴为您服务。……",
    "model": "qiniu/conatus-free",
    "asrModel": "qwen-audio-3.0-asr-flash",
    "size": 284144,
    "usage": { "prompt_tokens": 79, "completion_tokens": 160, "total_tokens": 239 }
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "语音识别失败：HTTP 429（响应为空或非 JSON）",
  "data": { "stage": "asr" }
}
```

```json
{
  "code": 1,
  "msg": "客服服务请求失败：HTTP 429 Too many requests for this free model",
  "data": { "stage": "chat", "text": "你好，欢迎光临中华美食街……" }
}
```

- 说明：服务端按「音频 → ASR 文字 → 追加为一条 user 消息 → 客服模型回答」一次完成，
  `stage` 标识失败发生在识别（asr）还是客服模型（chat）；chat 阶段失败时仍返回已识别的 `text`，
  前端可先展示用户的语音内容。ASR 逻辑抽取到 `backend/utils/wy_asr.js`，与 `/api/asr` 共用。
- 修改时间：2026-11-23 17:45:00

## 记录 13（接口下线：语音识别并入美食街客服）

- 删除的接口：`POST /api/support`、`POST /api/support/voice`（对应 support.html 在线客服页已删除）
- 保留并复用的接口：
  - `POST /api/asr`：行为与返回结构不变，内部改为调用 `backend/utils/wy_asr.js`
  - `POST /api/chat`：行为不变，美食街客服页新增语音入口后仍用它生成回答
- 当前语音链路：chat.html 录音 → `/api/asr` 转文字 → 填入输入框 → 用户确认后 `/api/chat` 回答
- 修改时间：2026-11-23 18:30:00

## 记录 14（知识库文件上传解析）

- 接口路径：`/api/kb/upload`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

```json
{
  "name": "美食街客服手册.docx",
  "data": "UEsDBBQABgAIAAAAIQ..."
}
```

- 支持类型：`txt / md / doc / docx / pdf / ppt / pptx`，单文件 ≤ 10MB；`data` 为文件 base64（不含 dataURL 前缀）
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "上传并解析成功",
  "data": {
    "id": 1,
    "name": "美食街客服手册.docx",
    "type": "docx",
    "size": 3182,
    "chars": 352,
    "chunks": 1,
    "preview": "中华美食街客服手册 一、营业时间：每天 10:30—22:30 营业……"
  }
}
```

- 解析实现：docx 用 mammoth、doc 用 word-extractor、pdf 用 pdf-parse、ppt/pptx 用 officeparser；
  文本按约 400 字切片（重叠 60 字）写入 `wy_kb_doc` 与 `wy_kb_chunk`
- 修改时间：2026-11-23 19:55:00

## 记录 15（知识库文档列表）

- 接口路径：`/api/kb/docs`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "total": 3,
    "totalChunks": 4,
    "list": [
      {
        "wy_id": 3,
        "wy_name": "美食街档口介绍.pptx",
        "wy_type": "pptx",
        "wy_size": 1602,
        "wy_chars": 109,
        "wy_chunks": 1,
        "wy_time": "2026-11-23 19:52:10"
      }
    ]
  }
}
```

- 修改时间：2026-11-23 19:55:00

## 记录 16（删除知识库文档）

- 接口路径：`/api/kb/docs/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id`（文档主键）
- 响应格式：

```json
{
  "code": 0,
  "msg": "删除成功",
  "data": { "id": 3, "removedChunks": 1 }
}
```

- 说明：同时删除该文档在 `wy_kb_chunk` 中的全部切片
- 修改时间：2026-11-23 19:55:00

## 记录 17（知识库 RAG 问答）

- 接口路径：`/api/kb/ask`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

```json
{ "question": "配送费怎么算？", "provider": "siliconflow", "topK": 4 }
```

- 参数说明：`provider` 可选（siliconflow / qiniu，默认 siliconflow）；`topK` 可选（1—8，默认 4）
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "问答成功",
  "data": {
    "question": "配送费怎么算？",
    "reply": "配送费3元，单笔订单满39元免配送费。",
    "provider": "siliconflow",
    "providerLabel": "硅基流动",
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "usage": { "prompt_tokens": 236, "completion_tokens": 29, "total_tokens": 265 },
    "sources": [
      {
        "id": 1,
        "doc": "美食街客服手册.docx",
        "seq": 1,
        "score": 6,
        "snippet": "三、配送范围：以美食街为中心周边 3 公里内提供配送……"
      }
    ]
  }
}
```

- 响应格式（知识库为空）：

```json
{ "code": 1, "msg": "知识库为空，请先上传文档", "data": { "sources": [] } }
```

- 说明：检索采用中文二字词重合度打分（无向量库），取 topK 片段拼进提示词；
  服务端控制台会打印 `[知识库问答] 发送给大模型`（完整 payload）与 `[知识库问答] 接收自大模型`（原始响应）
- 修改时间：2026-11-23 19:55:00

## 记录 18（图像识别）

- 接口路径：`/api/vision`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

```json
{ "image": "data:image/png;base64,iVBORw0KGgo...", "mime": "image/png" }
```

- 参数说明：
  - `image`：必填，图片 base64 或 dataURL，≤ 8MB，仅 `image/*`
  - `mime`：可选，`image` 为纯 base64 时使用；dataURL 会优先取其中的 mime
  - `question`：可选，默认「请用中文详细描述这张图片的内容，并给出 3 个关键词。」
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "识别成功",
  "data": {
    "reply": "图片中央是一个橙色圆形，下方有一条绿色横条，文字为 FOOD 806。关键词：橙色圆形、绿色条带、FOOD 806。",
    "model": "Qwen/Qwen3-VL-8B-Instruct",
    "mime": "image/png",
    "size": 10402,
    "usage": { "prompt_tokens": 1012, "completion_tokens": 68, "total_tokens": 1080 }
  }
}
```

- 响应格式（失败）：

```json
{ "code": 1, "msg": "识别失败：HTTP 400 ...", "data": null }
```

- 说明：请求上游硅基流动 `POST /v1/chat/completions`，消息体为 OpenAI 多模态格式
  `content: [{ type: "text" }, { type: "image_url", image_url: { url: dataURL } }]`；
  模型读取 `.env` 的 `SILICONFLOW_VISION_MODEL`（默认 `Qwen/Qwen3-VL-8B-Instruct`）；
  服务端控制台打印 `[图像识别] 发送给大模型`（摘要 + 图片字节数）与 `[图像识别] 接收自大模型`（原始响应前 3000 字）
- 修改时间：2026-11-23 21:30:00

## 记录 19（客服接口限流自动重试）

- 接口路径：`/api/chat`
- HTTP 方法：`POST`
- 变更说明：七牛云免费模型 `qiniu/conatus-free` 并发极低，实测会返回
  `429 Too many requests for this free model`。后端增加退避重试：
  - 触发条件：HTTP 429、503，或 HTTP 200 但 `choices[0].message.content` 为空
  - 重试间隔：0 秒 → 5 秒 → 12 秒，最多 3 次请求
  - 服务端控制台打印 `[七牛云 客服] 限流或空回复，5000ms 后重试（第 2 次请求）`
- 响应格式（重试后仍失败）：

```json
{
  "code": 1,
  "msg": "七牛云返回错误：Too many requests for this free model（已自动重试，共尝试 3 次）",
  "data": { "provider": "qiniu" }
}
```

- 说明：硅基流动同样适用该重试逻辑；正常成功的响应结构不变
- 修改时间：2026-11-23 22:05:00

## 记录 20（语音识别增加硅基流动兜底）

- 接口路径：`/api/asr`
- HTTP 方法：`POST`
- 变更说明：七牛 ASR 调用失败（如账号欠费返回
  `Account is suspended due to billing status`、429 限流、5xx）时，
  自动切换硅基流动 `POST /v1/audio/transcriptions`，模型
  `FunAudioLLM/SenseVoiceSmall`（`.env` 的 `SILICONFLOW_ASR_MODEL`）。
- 响应格式（成功，走兜底时 `provider` 为 siliconflow）：

```json
{
  "code": 0,
  "msg": "识别成功",
  "data": {
    "text": "你好，请问你们今天营业到几点？",
    "model": "FunAudioLLM/SenseVoiceSmall",
    "provider": "siliconflow",
    "size": 31724,
    "usage": null
  }
}
```

- 说明：服务端控制台先打印 `[语音识别] 七牛失败，尝试硅基流动兜底：...`，
  再输出识别结果；前端无需改动
- 修改时间：2026-11-25 01:00:00

