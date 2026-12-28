@echo off
setlocal
title GPFIRE v3.0 — Windows 64-bit Installer Builder
echo.
echo ========================================================
echo   GPFIRE v3.0 - Windows 64-bit EXE Installer Builder
echo ========================================================
echo.
echo This will compile:
echo   1) backend\dist\GPFIRE.exe          (Standalone x64 EXE)
echo   2) dist_installer\GPFIRE_v3.0_Setup.exe (Direct Installer)
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0build_gpfire.ps1"
if errorlevel 1 (
  echo.
  echo [ERROR] Build failed. Review the message above.
  pause
  exit /b 1
)

echo.
echo Done! Check dist_installer\GPFIRE_v3.0_Setup.exe
pause
