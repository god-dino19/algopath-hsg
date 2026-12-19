@echo off
chcp 65001 >nul
title AlgoPath HSG - Local Companion Judge (127.0.0.1:8787)
cd /d "%~dp0\.."

echo.
echo ============================================================
echo   AlgoPath HSG - 1-Click Local Companion Judge Bridge
echo ============================================================
echo   Mo trang web: https://algopath-hsg.vercel.app
echo   (Co the tao Shortcut file nay ra Desktop de dung hang ngay)
echo ============================================================
echo.

where python >nul 2>&1
if %errorlevel%==0 (
    python "tools\local_judge.py" --serve --port 8787
    goto :end
)

where py >nul 2>&1
if %errorlevel%==0 (
    py -3 "tools\local_judge.py" --serve --port 8787
    goto :end
)

echo [LOI] Khong tim thay Python 3 tren may.
echo Hay cai Python 3 tai: https://www.python.org/downloads/
echo (Nho tick chon "Add Python to PATH" khi cai dat)

:end
echo.
pause
