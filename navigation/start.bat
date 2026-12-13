@echo off
chcp 65001 >nul
title 漫行 City Guide - 本地服务（8806）
cd /d "%~dp0"

rem 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
rem 用途：一键启动（检查 Node → 首次安装依赖 → 启动 Express → 自动打开页面）
rem 用法：start.bat        打开前台首页
rem       start.bat db     打开后台数据库结构页

set "PORT=8806"

echo ============================================
echo   漫行 City Guide 本地启动
echo   学号 24001010806 / 孙绍词
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请先安装 Node.js 18 或更高版本：https://nodejs.org/
  echo.
  pause
  exit /b 1
)

if not exist "backend\.env" (
  echo [错误] 缺少 backend\.env
  echo        请复制 backend\.env.example 为 backend\.env，并填写 DB_PASSWORD。
  echo.
  pause
  exit /b 1
)

if not exist "backend\node_modules" (
  echo [提示] 首次运行，正在安装后端依赖...
  pushd backend
  call npm config set registry https://registry.npmmirror.com
  call npm install
  popd
  echo.
)

echo [提示] 服务地址：http://localhost:%PORT%

netstat -ano | findstr ":3306 " | findstr "LISTENING" >nul
if errorlevel 1 (
  echo [警告] 3306 上的 MySQL 没有运行，页面会提示数据库连接失败
  echo        请先双击 start-db.bat 启动数据库，再回到本窗口
  echo.
)

echo [提示] 首次使用请先导入数据库：
echo        mysql -u root -p ^< backend\ssc_schema.sql
echo        mysql -u root -p ssc_navigation ^< backend\ssc_seed.sql
echo.

if /i "%~1"=="db" (
  start "" /min cmd /c "timeout /t 4 >nul & start http://localhost:%PORT%/admin/db.html"
) else (
  start "" /min cmd /c "timeout /t 4 >nul & start http://localhost:%PORT%/index.html"
)

node backend\app.js
echo.
echo 服务已停止。按任意键关闭窗口。
pause >nul
