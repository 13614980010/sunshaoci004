# sql004 课程项目

- 学号：806
- 姓名：孙绍词

## 项目简介

原生 HTML / CSS / JavaScript 前端 + Node.js + Express 后端（RESTful + MVC），
数据库为 MySQL，后端端口固定 `8806`，接口统一以 `/api` 为前缀。

## 目录结构

```
sql004/
├── AGENTS.md                 项目规则
├── readme.md                 本文件
├── sunshaoci_prompt.md       提示词记录（追加写入）
├── frontend/                 前端静态资源（express.static 托管）
│   ├── index.html            首页（页面导航 + canvas 背景）
│   ├── css/                  样式
│   ├── js/                   脚本
│   ├── fonts/                iconfont 图标（如有）
│   └── images/               图片资源
└── backend/                  后端服务
    ├── app.js                Express 应用装配
    ├── server.js             启动入口（端口 8806）
    ├── config/db.js          MySQL 连接池
    ├── controllers/          控制器
    ├── routes/               路由（/api 前缀）
    ├── .env                 数据库凭据（不提交）
    ├── ssc_interface.md     接口记录（追加写入）
    └── ssc_database.md      数据库记录（追加写入）
```

## 启动方式

```bash
# 后端依赖
cd backend
npm i

# 启动服务（前端首页与接口同端口）
node server.js
```

- 前端首页：http://localhost:8806/index.html
- 健康检查：http://localhost:8806/api/health

## 约定

- 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 表示成功
- CSS 类名、JS 变量/函数、数据库表名均以 `wy_` 开头
- 数据库凭据只写在 `backend/.env`，不进入代码与版本库
