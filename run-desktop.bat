@echo off
rem Opens the native app or its live developer window. Owner: Majid.
cd /d "%~dp0"
if "%~1"=="--dev" (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0apps\desktop\scripts\open_desktop.ps1" -Development
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0apps\desktop\scripts\open_desktop.ps1"
)
exit /b %errorlevel%
