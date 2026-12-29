@echo off
setlocal
title PBD SMART SCHOOL 0.6 - Windows Installer Builder
cd /d "%~dp0"
echo ======================================================
echo   PBD SMART SCHOOL V0.6 - WINDOWS INSTALLER x64
echo ======================================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js belum terpasang. Install Node.js 20 LTS atau 22 LTS.
  echo https://nodejs.org/
  pause
  exit /b 1
)
node -e "const v=process.versions.node.split('.')[0]; if(+v<20) process.exit(1)"
if errorlevel 1 (
  echo Versi Node.js minimal 20 diperlukan.
  pause
  exit /b 1
)
echo [1/4] Memasang dependency...
call npm install
if errorlevel 1 goto :failed
echo.
echo [2/4] Pemeriksaan sintaks...
call npm run check
if errorlevel 1 goto :failed
echo.
echo [3/4] Membersihkan hasil build lama...
if exist release rmdir /s /q release
mkdir release
echo.
echo [4/4] Membuat installer NSIS x64...
call npm run dist:win
if errorlevel 1 goto :failed
echo.
echo ======================================================
echo BUILD BERHASIL. Installer ada di:
echo %CD%\release\
echo ======================================================
explorer "%CD%\release"
pause
exit /b 0
:failed
echo.
echo BUILD GAGAL. Baca pesan error di atas.
pause
exit /b 1
