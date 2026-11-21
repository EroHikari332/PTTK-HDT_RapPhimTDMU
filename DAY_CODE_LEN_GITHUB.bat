@echo off
title UP CODE RAP TDMU LEN GITHUB
cls

echo ====================================================================
echo             DANG DAY TOAN BO CODE RAP TDMU LEN GITHUB
echo ====================================================================
echo.

set "PATH=D:\Git\cmd;C:\Program Files\Git\cmd;%PATH%"

where git >nul 2>nul
if %errorlevel% neq 0 (
    echo [!] Khong tim thay Git. Vui long cai dat Git tai: https://git-scm.com
    echo.
    pause
    exit /b
)

echo [1/3] Kiem tra Git: OK!
echo.

echo [2/3] Dang kiem tra file va cap nhat commit moi nhat...
git branch -M main
git remote remove origin >nul 2>nul
git remote add origin https://github.com/EroHikari332/PTTK-HDT_RapPhimTDMU.git
git add .
git commit -m "feat: He thong dat ve Rap Phim TDMU - PTTK HDT" >nul 2>nul

echo.
echo [3/3] Dang day code len GitHub: https://github.com/EroHikari332/PTTK-HDT_RapPhimTDMU.git
echo (Neu co cua so trinh duyet hien len, vui long chon 'Sign in with your browser' de xac thuc)
echo.

git push -u origin main --force

if %errorlevel% equ 0 (
    echo.
    echo ====================================================================
    echo [OK] DA DAY TOAN BO CODE LEN GITHUB THANH CONG!
    echo Link repo: https://github.com/EroHikari332/PTTK-HDT_RapPhimTDMU
    echo ====================================================================
) else (
    echo.
    echo ====================================================================
    echo [!] Neu gap loi xac thuc, ban co the dang nhap bang cach:
    echo     1. Chon 'Sign in with your browser' tren cua so popup Git
    echo     2. Hoac dung Personal Access Token (PAT) cua GitHub
    echo ====================================================================
)

echo.
pause
