@echo off
chcp 65001 >nul
title HE THONG RAP PHIM TDMU - LOCALHOST:3000
cls
echo ====================================================================
echo             RẠP CHIẾU PHIM TDMU - ĐẠI HỌC THỦ DẦU MỘT
echo          HỆ THỐNG ĐẶT VÉ PHIM (KHÁCH HÀNG - NHÂN VIÊN - QUẢN LÝ)
echo ====================================================================
echo.
echo [1/2] Đang tự động mở trình duyệt web...
start "" "http://localhost:3000/index.html"
echo [2/2] Đang khởi động máy chủ Node.js trên cổng 3000...
echo.
echo ====================================================================
echo * Trang Khách Hàng:  http://localhost:3000/index.html
echo * Trang Nhân Viên:   http://localhost:3000/nhanvien.html
echo * Trang Quản Trị:    http://localhost:3000/quanly.html
echo ====================================================================
echo.
echo (Nhấn Ctrl + C để dừng máy chủ khi cần)
echo.

node server.js
pause
