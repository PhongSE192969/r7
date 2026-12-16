@echo off
chcp 65001 >nul
title Family Quest - Wi-Fi
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
    echo Cai Node.js 22 truoc khi chay game.
    goto failed
)
if not exist "node_modules\.bin\vite.cmd" (
    echo Dang cai thu vien...
    call npm ci --no-audit --no-fund
    if errorlevel 1 goto failed
)
if not exist "dist\index.html" (
    echo Dang build game...
    call npm run build
    if errorlevel 1 goto failed
)
node scripts/launch-backend.mjs
if errorlevel 1 goto failed
exit /b 0

:failed
pause
exit /b 1
