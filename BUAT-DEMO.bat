@echo off
REM =====================================================================
REM  Double-click file ini untuk membuat dist\TechCare-Demo.html
REM  Tidak perlu install apa pun. Windows sudah punya PowerShell.
REM =====================================================================
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\buat-standalone.ps1"
echo.
pause
