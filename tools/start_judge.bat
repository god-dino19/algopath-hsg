@echo off
chcp 65001 >nul
title AlgoPath HSG - Local C++17 Judge Bridge (127.0.0.1:8787)
cd /d "%~dp0\.."

set EXTRA_ARGS=
if /I "%~1"=="--offline" set EXTRA_ARGS=--serve-web
if /I "%~1"=="--serve-web" set EXTRA_ARGS=--serve-web

where python >nul 2>&1
if %errorlevel%==0 (
    python "tools\local_judge.py" --serve --port 8787 %EXTRA_ARGS%
    goto :end
)

where py >nul 2>&1
if %errorlevel%==0 (
    py -3 "tools\local_judge.py" --serve --port 8787 %EXTRA_ARGS%
    goto :end
)

echo [LOI] Khong tim thay Python 3 tren may.
echo Hay cai Python 3 tai: https://www.python.org/downloads/
echo (Nho tick chon "Add Python to PATH" khi cai dat)

:end
echo.
pause
