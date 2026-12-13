# 发布指南 · 让别人从自己的电脑上打开这个项目

<!-- 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash -->

本项目是**路径 A（真实后端 + 真实 MySQL）**，页面里的数据全部由 `backend/app.js` 现场查库返回。
所以它不能像纯静态页面那样拖到 Gitee Pages / Vercel 上就完事——**必须有一台能跑 Node 和 MySQL 的机器**，
并且那台机器要有公网地址。

## 一、三种方式对比

| 方式 | 别人能否随时打开 | 地址是否固定 | 成本 | 适用 |
| --- | --- | --- | --- | --- |
| **云服务器部署**（推荐） | 能，电脑关机也能开 | 固定（`http://IP:8806`，绑域名后是网址） | 学生机约 10 元/月起 | 交作业、长期可访问 |
| **内网穿透**（临时） | 能，但你的电脑必须开着、MySQL 必须开着 | 免费版每次重启会变 | 0 元（需注册） | 答辩当天给老师看几分钟 |
| 静态托管（Gitee Pages / Vercel） | 能打开页面，但 `/api/*` 全部 404 | 固定 | 0 元 | **不可用**，会显示「这个地址没有后端服务」 |

> 结论：要"别人在自己的电脑上随时能看"，只有第一条路走得通。第二条只适合当场演示。

## 二、云服务器部署（约 15 分钟）

### 1. 买机器

- 腾讯云 / 阿里云「轻量应用服务器」，2 核 2G、Ubuntu 22.04 或 24.04，学生认证后约 10 元/月
- 购买时**记住公网 IP**，并在控制台「防火墙 / 安全组」放行 `22`、`80`、`8806` 三个端口

### 2. 登录服务器

```bash
ssh root@你的公网IP
```

### 3. 一条命令部署

```bash
export DB_PASS='给项目用的数据库密码，自己定，别用 123456'
curl -fsSL https://gitee.com/sun-shaoci/advanced-web-design/raw/navigation/deploy/setup-ubuntu.sh -o /tmp/setup.sh
bash /tmp/setup.sh
```

脚本做的事（也可 `git clone` 后手动一步步执行）：

1. 装 `git`、Node.js 22（NodeSource）、MySQL 8（apt），并 `systemctl enable --now mysql`
2. `git clone -b navigation` 到 `/opt/navigation`
3. 导入 `backend/ssc_schema.sql`（建库建表）+ `backend/ssc_seed.sql`（测试数据）
4. 创建数据库账号 `ssc`，只授权 `ssc_navigation.*`（不用 root 跑应用）
5. 写 `/opt/navigation/backend/.env`，权限 600
6. `npm i --omit=dev` + `pm2 start app.js --name city-guide` + `pm2 save` + 开机自启
7. `ufw` 放行 22 / 80 / 8806

### 4. 验证

```bash
curl http://127.0.0.1:8806/api/health      # 期望 {"code":0,...,"db":"MySQL · ssc_navigation"}
pm2 logs city-guide --lines 20
```

浏览器打开 `http://你的公网IP:8806/index.html`。手机 4G 流量也能开，说明真的在公网上了。

### 5. 可选：用 80 端口 / 域名 / HTTPS

```bash
sudo cp /opt/navigation/deploy/nginx-city-guide.conf /etc/nginx/sites-available/city-guide
sudo ln -sf /etc/nginx/sites-available/city-guide /etc/nginx/sites-enabled/city-guide
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

有域名时把配置里 `server_name _;` 改成域名，再：

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d 你的域名
```

### 6. 更新代码

```bash
cd /opt/navigation && git pull origin navigation && cd backend \
  && npm i --omit=dev && pm2 restart city-guide
```

## 三、内网穿透（当天演示用）

你的电脑、MySQL、后端都在跑的前提下，把 8806 映射到公网：

| 工具 | 免费版 | 说明 |
| --- | --- | --- |
| **cpolar** | 有，随机域名 24 小时有效 | 国内节点，注册后 `cpolar http 8806` 即得地址 |
| **花生壳** | 有，需实名认证 | 带宽小，网页够用 |
| **cloudflared**（无账号快速隧道） | 免注册 | 命令 `cloudflared tunnel --url http://localhost:8806`，会给出 `*.trycloudflare.com` 地址 |

> 本机实测：`cloudflared` 无账号隧道返回 `429 Tunnelstore request failed`（该出口 IP 被限流），
> 所以演示前请优先用 cpolar / 花生壳，并**提前一天试通**。
> 穿透期间电脑不能睡眠、MySQL 不能关，断电即失效。

## 四、安全提醒（放到公网前必须做）

- `admin / 123456` 是演示密码，公网可访问时**先登录后台把密码改掉**，或演示完立刻下线
- `backend/.env` 权限 600，且已 `.gitignore`，确认没被推到仓库（本项目已核查：远端 149 个文件不含 `.env`）
- 服务器安全组只放行必要端口；不用 root 跑 Node（脚本已用 `ssc` 账号连库）
- 不想暴露后台时，可在 Nginx 里把 `/admin/` 限制为校园网或加 Basic Auth

## 五、常见问题

| 现象 | 原因 / 处理 |
| --- | --- |
| 浏览器打不开，`curl` 本机正常 | 安全组 / 防火墙没放行 8806；`ufw status` 确认 |
| 页面能开，接口 500 | `.env` 的库名或密码不对；`pm2 logs` 看 `ER_ACCESS_DENIED` |
| 页面顶部红条「这个地址没有后端服务」 | 打开的是静态托管地址，不是 Node 服务的地址 |
| 图片、样式 404 | 部署目录不是完整仓库，确认 `frontend/` 与 `backend/` 同级存在 |
| 重启服务器后网站 502 | 没执行 `pm2 save` + `pm2 startup`，或 MySQL 没自启（`systemctl enable mysql`） |
