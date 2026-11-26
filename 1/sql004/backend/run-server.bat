@echo off
setlocal
cd /d "%~dp0"

REM sql004 backend watchdog: restart node every 3 seconds after exit
:wy_loop
node server.js >> server.log 2>&1
ping -n 4 127.0.0.1 >nul
goto wy_loop
