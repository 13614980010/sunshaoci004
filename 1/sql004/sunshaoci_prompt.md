# 提示词记录

> 每次向 AI 发出开发指令后追加：时间 | 提示词全文 | 大模型名称。仅追加，禁止覆盖已有内容。

## 记录 1

- 时间：2026-11-19 13:39:38
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 请初始化本项目：
> 1、git init + .gitignore（排除 node_modules、.env）+ 首次提交
> 2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
> 3、创建前端首页 index.html，包括姓名孙绍词、学号806、项目名称、项目类别（自选、模仿），所有完成的 html 页面的超链接。有 canvas 背景动画。主体是页面链接导航。页面美观。
> 4、创建 readme.md，在根目录下，包括学号、姓名。

## 记录 2

- 时间：2026-11-19 13:44:06
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 创建运行后台的bat文件，在根目录下。

## 记录 3

- 时间：2026-11-19 13:46:39
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 创建运行后台的 bat 文件，放在项目根目录：
> 1、自动切换到 backend 目录再启动（用 %~dp0，双击时不受当前路径影响）；
> 2、使用 chcp 65001 避免中文日志乱码；
> 3、启动命令与 package.json 中的脚本保持一致；
> 4、结尾加 pause，出错时窗口不关闭。

## 记录 4

- 时间：2026-11-19 13:54:47
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 创建 database.html 页面，输入用户名，密码，链接数据库，数据库使用 mysql，成功和错误都有提示，默认用户名 root，密码 L4。

## 记录 5

- 时间：2026-11-19 14:00:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 完成科技新闻列表页面，新闻的数据存在数据库表里。网页显示后端接口链接和数据内容。

## 记录 6

- 时间：2026-11-19 14:30:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 完成科技新闻列表页面：
> 1、在 MySQL 中建表 wy_news，字段包含：id、title、summary、content、source、publish_time、cover_img；
> 2、插入至少 8 条真实的科技新闻测试数据；
> 3、后端提供 GET /api/news 接口，返回全部新闻（按发布时间倒序），统一 JSON 格式 { code, msg, data }；
> 4、新建 frontend/news.html，页面顶部显示当前调用的接口地址，下方以列表展示新闻标题、摘要、来源、时间；
> 5、数据用 fetch 获取，控制台输出返回数据；
> 6、把建表与插入数据的 SQL 追加写入 backend/ssc_database.md，接口信息追加写入 backend/ssc_interface.md，本次提示词追加写入 sunshaoci_prompt.md；
> 7、在 frontend/index.html 增加入口链接。

## 记录 7

- 时间：2026-11-19 15:15:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 完成图文列表，图片可以使用网络图片或创建图片，创建一个新的表，网页显示后端接口链接和数据内容。

## 记录 8

- 时间：2026-11-19 15:40:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 完成图文列表页面：
> 1、在 MySQL 中新建表 ssc_gallery，字段：id、title、description、img_url、category、create_time，插入至少 8 条测试数据；
> 2、后端提供 GET /api/gallery 接口，返回全部图文数据；
> 3、新建 frontend/gallery.html，页面顶部显示接口地址，下方用网格布局展示“上图下文”卡片：图片、标题、描述；
> 4、图片加载失败时显示占位色块，不要出现破图图标；
> 5、页面适配手机宽度；
> 6、记录写入 backend/ssc_database.md、backend/ssc_interface.md 和 sunshaoci_prompt.md，并在首页加入口。

## 记录 9

- 时间：2026-11-23 13:20:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 使用硅基流动API key创建基本AI应用:AI聊天
> Api-key：sk-rfim**********（密钥已脱敏，实际值仅保存在 backend/.env 的 SILICONFLOW_API_KEY）

## 记录 10

- 时间：2026-11-23 14:05:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> curl --request POST ^
>   --url `https://api.siliconflow.cn/v1/chat/completions` ^
>   -H "Content-Type: application/json" ^
>   -H "Authorization: Bearer sk-rfim**********" ^
>   -d "{\"model\":\"deepseek-ai/DeepSeek-V4-Flash\",\"messages\":[{\"role\":\"system\",\"content\":\"你是一个有用的助手\"},{\"role\":\"user\",\"content\":\"你好，请介绍一下你自己\"}]}"
>
> （密钥已脱敏，实际值仅保存在 backend/.env）

## 记录 11

- 时间：2026-11-23 14:20:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> SILICONFLOW_API_KEY=sk-rfim**********
> SILICONFLOW_BASE_URL=https://api.siliconflow.cn/v1
> SILICONFLOW_MODEL=deepseek-ai/DeepSeek-V4-Flash
>
> （密钥已脱敏，实际值仅保存在 backend/.env）

## 记录 12

- 时间：2026-11-23 14:35:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 收前端发来的 messages 数组 → 带上 Key 转发给硅基流动 → 把模型的回答原样返回给前端。

## 记录 13

- 时间：2026-11-23 14:50:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 一个输入框 + 一个发送按钮 + 一块消息区。发送后把"用户的话"先显示出来，再等接口返回追加"AI 的回答"，等待期间显示"正在思考…"

## 记录 14

- 时间：2026-11-23 15:00:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 使用七牛的 api key 完成在线客服页面：
> Model ID：qiniu/conatus-free
> Api-key：sk-843a****************（密钥已脱敏，实际值仅保存在 backend/.env 的 QINIU_API_KEY）
> OpenAI BaseURL：https://api.qnaigc.com/v1

## 记录 15

- 时间：2026-11-23 16:00:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 检查你的项目：.env 是否在 .gitignore 中；前端代码里是否残留 Key； 把 Key 截图打码后再放进作业文档。列出你找到的 3 处"可能泄露 Key 的地方"。
> 把 AI 聊天改造成"中华美食街在线客服"：只回答营业时间、招牌菜、配送范围三类问题； 问到其他内容时礼貌引导留言。要求写出 system 提示词、测试 5 个问题（3 个该答、2 个该拒）， 并解释为什么这样写能"管住"模型。
> 让页面支持在"硅基流动 / 七牛"之间切换（后端读取配置即可，前端加一个下拉框）， 并现场演示切换后照常对话。答辩三问： ① 为什么 Key 不能放前端？② 多轮对话为什么要把历史消息一起发？ ③ 换个平台你改哪几个值？为什么只改这几个？

## 记录 16

- 时间：2026-11-23 16:40:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 实现一个语音识别的功能，使用七牛的Qwen-Audio-3.0-ASR-Flash模型，输入语音，输出文字。

## 记录 17

- 时间：2026-11-23 17:15:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 把刚才的语音识别功能集成到之前的在线客服页面，增加一个语音输入按钮

## 记录 18

- 时间：2026-11-23 17:40:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 好的，按这个方案修改后端接口

> （方案确认：新增 POST /api/support/voice，后端收音频 → 调 ASR 转文字 → 自动走客服模型回复，
> 前端一次请求拿到「识别文字 + 客服回答」）

## 记录 19

- 时间：2026-11-23 18:25:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 把七牛云AI的语音识别功能放到美食街在线客服中，可以实现语音识别功能，其他功能不变，剩下语音识别和在线客服页面删除

## 记录 20

- 时间：2026-11-23 19:05:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 语音识别的按钮不好使

## 记录 21

- 时间：2026-11-23 19:35:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 完成知识库文件上传功能，构建2个知识库文件，完成基于知识库的问答，支持doc和docx，ppt，完成知识库管理（RAG）：基于本地文件（如 PDF/TXT）上传、解析，构建专属自动客服或问答系统，包括知识库文件上传模块。在控制台输出发送给大模型的数据和接受自大模型的数据。

## 记录 22

- 时间：2026-11-23 21:10:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 在课程实践里面加一个LLM实践操作痕迹展示，里面包含：1、页面支持在"硅基流动 / 七牛"之间切换实现AI客服（后端读取配置即可，前端加一个下拉框）， 并现场演示切换后照常对话。2、完成知识库实现（自己上传文件、验证知识库功能）3、图像识别（上传图片，测试图片识别功能）4、语音识别（测试语音识别功能）

## 记录 23

- 时间：2026-11-23 22:00:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> （上传截图）LLM 操作痕迹展示页 · 01 AI 客服切到「七牛云」后提问「你们几点营业」，
> 回复气泡显示：`请求失败：七牛云返回错误：Too many requests for this free model`
>
> （意图：解决七牛免费模型 429 限流导致演示失败的问题）

## 记录 24

- 时间：2026-11-25 00:40:00
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

> 测试截图必须包含url，里面有接口信息包含我的学号后三位806，而且我的姓名是孙绍词，并且解决服务器不可用的问题`c:\Users\29118\Desktop\高级网页设计\sql004`



