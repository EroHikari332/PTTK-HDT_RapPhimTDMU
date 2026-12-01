@echo off
title HE THONG RAP PHIM TDMU - NODE.JS API + SQL SERVER (PORT 3000)
cls

echo ====================================================================
echo             RAP CHIEU PHIM TDMU - DAI HOC THU DAU MOT
echo         DONG BO DA THIET BI QUA NODE.JS API + SQL SERVER
echo ====================================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    if exist "C:\Program Files\nodejs\node.exe" set "PATH=C:\Program Files\nodejs;%PATH%"
)
where node >nul 2>nul
if errorlevel 1 (
    for /f "delims=" %%D in ('powershell -NoProfile -Command "$f = Get-ChildItem -Path 'D:\Bai Tap' -Filter 'node.exe' -Recurse -Depth 3 -ErrorAction SilentlyContinue | Select-Object -First 1; if ($f) { $f.DirectoryName }"') do (
        set "PATH=%%D;%PATH%"
    )
)

where node >nul 2>nul
if errorlevel 1 (
    echo [LOI] Khong tim thay Node.js tren may. Vui long cai dat Node.js!
    pause
    exit /b 1
)

rem Giai phong cong 3000 neu co tien trinh cu dang chay ngam
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000" ^| findstr "LISTENING"') do (
    taskkill /f /pid %%a >nul 2>nul
)

echo [1/2] Dang mo trinh duyet web...
start "" "http://localhost:3000/index.html"

echo [2/2] Dang khoi dong may chu Node.js + SQL Server tren cong 3000...
echo.
echo ====================================================================
echo * Trang Khach Hang:  http://localhost:3000/index.html
echo * Trang Nhan Vien:   http://localhost:3000/nhanvien.html
echo * Trang Quan Ly:     http://localhost:3000/quanly.html
echo * Luu y: Cac thiet bi khac cung Wi-Fi truy cap theo dia chi LAN
echo          hien thi o dong [LAN] ben duoi de dong bo SQL Server.
echo ====================================================================
echo.
echo (Nhan Ctrl + C de dung may chu khi can)
echo.

node server.js
pause
