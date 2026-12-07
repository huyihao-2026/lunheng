@echo off
chcp 65001 >nul
cd /d "%~dp0"
powershell.exe -NoProfile -STA -ExecutionPolicy Bypass -File "scripts\set-ai-key.ps1"
if errorlevel 1 (
  echo.
  echo 脚本没有完成。按任意键关闭。
  pause >nul
)
