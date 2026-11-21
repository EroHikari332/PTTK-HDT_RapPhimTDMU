@echo off
chcp 65001 >nul
title UP CODE RAP TDMU LEN GITHUB
cls
echo ====================================================================
echo        CÔNG CỤ ĐẨY TOÀN BỘ CODE RAP TDMU LÊN GITHUB TỰ ĐỘNG
echo ====================================================================
echo.

where git >nul 2>nul
if %errorlevel% neq 0 (
    echo [!] Máy tính của bạn chưa cài đặt Git.
    echo     Vui lòng tải và cài đặt Git tại: https://git-scm.com/download/win
    echo     (Sau khi cài xong, mở lại file này để đẩy code)
    echo.
    pause
    exit /b
)

echo [1/4] Kiểm tra Git: ĐÃ CÓ GIT!
echo.
set /p REPO_URL="Nhập Link Repository GitHub của bạn (VD: https://github.com/username/RapTDMU.git): "
if "%REPO_URL%"=="" (
    echo [!] Chưa nhập link GitHub. Hủy thao tác!
    pause
    exit /b
)

echo.
echo [2/4] Khởi tạo Git repository...
if not exist ".git" (
    git init
    git branch -M main
)

echo [3/4] Đang thêm file và tạo commit...
git add .
git commit -m "feat: Cap nhat he thong dat ve RapTDMU, sua loi ma khuyen mai va gioi han 1 lan/tai khoan"

echo [4/4] Đang đẩy code lên GitHub...
git remote remove origin 2>nul
git remote add origin %REPO_URL%
git push -u origin main --force

echo.
echo ====================================================================
echo [OK] ĐÃ ĐẨY CODE LÊN GITHUB THÀNH CÔNG!
echo ====================================================================
pause