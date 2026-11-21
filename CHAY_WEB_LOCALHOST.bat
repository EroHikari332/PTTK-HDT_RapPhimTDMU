@echo off
title HE THONG RAP PHIM TDMU - LOCALHOST:3000
cls

echo ====================================================================
echo             RAP CHIEU PHIM TDMU - DAI HOC THU DAU MOT
echo          HE THONG DAT VE PHIM (KHACH HANG - NHAN VIEN - QUAN LY)
echo ====================================================================
echo.

set "PATH=D:\Bai Tap\Do an co so nganh\Node js;%PATH%"

rem Giai phong cong 3000 neu co tien trinh cu dang chay ngam
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000" ^| findstr "LISTENING"') do (
    taskkill /f /pid %%a >nul 2>nul
)

echo [1/2] Dang mo trinh duyet web...
start "" "http://localhost:3000/index.html"

echo [2/2] Dang khoi dong may chu Node.js tren cong 3000...
echo.
echo ====================================================================
echo * Trang Khach Hang:  http://localhost:3000/index.html
echo * Trang Nhan Vien:   http://localhost:3000/nhanvien.html
echo * Trang Quan Ly:     http://localhost:3000/quanly.html
echo ====================================================================
echo.
echo (Nhan Ctrl + C de dung may chu khi can)
echo.

node server.js
pause
