@echo off
chcp 65001 >nul
title City Guide - start MySQL 3306
cd /d "%~dp0"

rem Author: Sun Shaoci 24001010806 | 2026-12-07 | Model: DeepSeek-V4.1-Flash
rem Purpose: start the portable MySQL 8.0 of this project (not a system service)
rem Usage: double click, wait for OK, then run start.bat
rem Note: edit MYDIR if MySQL is installed elsewhere, or use "net start mysql"

set "MYDIR=C:\Users\29118\WorkBuddy\tools\mysql829\mysql-8.0.29-winx64"
set "MYPORT=3306"

echo ============================================
echo   MySQL 3306
echo ============================================
echo.

netstat -ano | findstr ":%MYPORT% " | findstr "LISTENING" >nul
if not errorlevel 1 (
  echo [OK] 3306 已在监听，无需重复启动
  if /i not "%~1"=="-y" ping -n 5 127.0.0.1 >nul
  exit /b 0
)

if not exist "%MYDIR%\bin\mysqld.exe" (
  echo [FAIL] 未找到 mysqld
  echo [FAIL] 路径：%MYDIR%
  if /i not "%~1"=="-y" pause >nul
  exit /b 1
)

if not exist "%MYDIR%\tmp" mkdir "%MYDIR%\tmp"

echo [..] 正在启动 mysqld
start "MySQL 3306" /min "%MYDIR%\bin\mysqld.exe" --basedir="%MYDIR%" --datadir="%MYDIR%\data" --tmpdir="%MYDIR%\tmp" --port=%MYPORT% --bind-address=127.0.0.1 --character-set-server=utf8mb4 --collation-server=utf8mb4_general_ci --log-error="%MYDIR%\data\run.err"

set "OK="
for /l %%i in (1,1,10) do (
  if not defined OK (
    ping -n 3 127.0.0.1 >nul
    netstat -ano | findstr ":%MYPORT% " | findstr "LISTENING" >nul
    if not errorlevel 1 set "OK=1"
  )
)

if defined OK (
  echo [OK] 3306 已就绪，接着双击 start.bat
) else (
  echo [FAIL] 20 秒内没连上 3306
  echo [FAIL] 日志：%MYDIR%\data\run.err
)
echo.
if /i not "%~1"=="-y" (
  echo 按任意键退出
  pause >nul
)
