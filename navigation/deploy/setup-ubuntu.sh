#!/usr/bin/env bash
# 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
# 文件职责：在 Ubuntu 22.04 / 24.04 云服务器上一键部署「漫行 City Guide」
# 用法：
#   export DB_PASS='给项目用的数据库密码'
#   sudo -E bash deploy/setup-ubuntu.sh
# 说明：脚本可重复执行（拉取最新 navigation 分支、重建表与测试数据、重启 pm2）

set -euo pipefail

REPO="${REPO:-https://gitee.com/sun-shaoci/advanced-web-design.git}"
BRANCH="${BRANCH:-navigation}"
APP_DIR="${APP_DIR:-/opt/navigation}"
APP_USER="ssc"
APP_PASS="${DB_PASS:?请先 export DB_PASS='给项目用的数据库密码'}"
APP_PORT="${APP_PORT:-8806}"

[ "$(id -u)" -eq 0 ] || { echo "请用 root 或 sudo 执行"; exit 1; }

echo "[1/7] 安装 git / Node.js 22 / MySQL 8"
apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq git curl ca-certificates
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  DEBIAN_FRONTEND=noninteractive apt-get install -y -qq nodejs
fi
if ! command -v mysql >/dev/null; then
  DEBIAN_FRONTEND=noninteractive apt-get install -y -qq mysql-server
fi
systemctl enable --now mysql

echo "[2/7] 拉取代码（$BRANCH 分支）"
mkdir -p "$APP_DIR"
if [ -d "$APP_DIR/.git" ]; then
  git -C "$APP_DIR" fetch -q origin "$BRANCH"
  git -C "$APP_DIR" checkout -q -B "$BRANCH" "origin/$BRANCH"
  git -C "$APP_DIR" reset -q --hard "origin/$BRANCH"
else
  git clone -q -b "$BRANCH" "$REPO" "$APP_DIR"
fi

echo "[3/7] 建库并导入结构与测试数据"
mysql < "$APP_DIR/backend/ssc_schema.sql"
mysql < "$APP_DIR/backend/ssc_seed.sql"

echo "[4/7] 创建项目数据库账号 $APP_USER"
mysql <<SQL
CREATE USER IF NOT EXISTS '$APP_USER'@'localhost' IDENTIFIED BY '$APP_PASS';
ALTER USER '$APP_USER'@'localhost' IDENTIFIED BY '$APP_PASS';
GRANT ALL PRIVILEGES ON ssc_navigation.* TO '$APP_USER'@'localhost';
FLUSH PRIVILEGES;
SQL

echo "[5/7] 写 backend/.env（权限 600，不入库）"
cat > "$APP_DIR/backend/.env" <<EOF
PORT=$APP_PORT
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=$APP_USER
DB_PASSWORD=$APP_PASS
DB_NAME=ssc_navigation
LLM_BASE_URL=https://api.deepseek.com/v1
LLM_API_KEY=
LLM_MODEL=deepseek-chat
EOF
chmod 600 "$APP_DIR/backend/.env"

echo "[6/7] 安装后端依赖"
cd "$APP_DIR/backend"
npm config set registry https://registry.npmmirror.com
npm i --omit=dev --no-audit --no-fund

echo "[7/7] pm2 守护进程 + 防火墙"
npm i -g pm2 --no-audit --no-fund
pm2 delete city-guide >/dev/null 2>&1 || true
pm2 start app.js --name city-guide
pm2 save
pm2 startup systemd -u root --hp /root >/dev/null 2>&1 || true

ufw allow 22/tcp >/dev/null 2>&1 || true
ufw allow 80/tcp >/dev/null 2>&1 || true
ufw allow "$APP_PORT"/tcp >/dev/null 2>&1 || true

IP="$(curl -s -m 5 https://ifconfig.me || echo '<公网IP>')"
echo
echo "部署完成："
echo "  前台  http://$IP:$APP_PORT/index.html"
echo "  后台  http://$IP:$APP_PORT/admin/login.html（admin / 123456）"
echo "  结构  http://$IP:$APP_PORT/admin/db.html"
echo "查看日志：pm2 logs city-guide"
