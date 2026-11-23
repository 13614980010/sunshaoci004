@echo off
chcp 65001 >nul
REM 姓名：孙绍词 | 学号：806 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
REM 功能：一键启动 sql004 后端服务（Node.js + Express，端口 8806）
REM 用法：双击本文件，或在任意目录执行本脚本；%~dp0 保证始终以脚本所在目录为基准

title sql004 backend - port 8806

REM 1) 切换到脚本所在目录下的 backend，双击运行不受当前路径影响
cd /d "%~dp0backend"
if errorlevel 1 (
    echo [错误] 未找到 backend 目录，请确认脚本放在项目根目录。
    pause
    exit /b 1
)

REM 首次运行先安装依赖
if not exist "node_modules" (
    echo [1/2] 未检测到 node_modules，正在安装依赖...
    call npm i
    if errorlevel 1 (
        echo [错误] 依赖安装失败，请检查网络或 npm 源配置。
        pause
        exit /b 1
    )
) else (
    echo [1/2] 依赖已存在，跳过安装。
)

REM 2) 启动命令与 package.json 的 scripts.start 保持一致（npm start -> node server.js）
echo [2/2] 正在启动服务：http://localhost:8806
echo 按 Ctrl+C 可停止服务。
echo.

call npm start

REM 3) 记录退出码，出错时窗口保留，方便查看日志
set "WY_EXIT_CODE=%ERRORLEVEL%"
echo.
if not "%WY_EXIT_CODE%"=="0" (
    echo [错误] 服务异常退出，退出码：%WY_EXIT_CODE%
) else (
    echo 服务已停止。
)
pause
exit /b %WY_EXIT_CODE%
