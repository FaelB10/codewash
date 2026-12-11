@echo off
setlocal
title Level Up RPG - CodeWash Launcher

echo ===================================================
echo     🧼 CodeWash Inc. - Level Up RPG Launcher
echo ===================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not found in your PATH!
    echo Please install Node.js v20+ from https://nodejs.org
    pause
    exit /b 1
)

if not exist "node_modules\" (
    echo [INFO] Installing project dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Dependency installation failed!
        pause
        exit /b 1
    )
)

echo [INFO] Starting Level Up RPG in development mode...
echo [INFO] The browser should open automatically or visit: http://localhost:5173
echo.
call npm run dev
pause
