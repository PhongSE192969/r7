@echo off
chcp 65001 >nul
title MLN131 - Penalty Game Backend Launcher
cd /d "%~dp0"

REM =====================================================================
REM [TUY CHON] HAN CHET LINK VERCEL CUA BAN VAO DAY!
REM Vi du: set VERCEL_URL=https://mln131-ruby.vercel.app
REM Neu de trong, script se mo truc tiep link HTTPS cua server nay (da co san Frontend!)
REM =====================================================================
set VERCEL_URL=https://mln131-ruby.vercel.app

echo.
echo ==========================================================
echo   MLN131 FAMILY QUEST - KHOI DONG BACKEND 1-CLICK
echo ==========================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [LOI] May chua cai Node.js! Vui long cai Node.js tai https://nodejs.org
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [1/3] Dang cai dat thu vien lan dau...
    call npm install
)

if not exist "dist" (
    echo [2/3] Dang build giao dien Frontend...
    call npm run build
)

echo [3/3] Dang don cong 3001 (neu con ban cu) va chay Backend + Tunnel HTTPS...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3001 " ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>nul
node scripts/launch-backend.mjs

pause
