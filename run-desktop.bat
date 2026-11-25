@echo off
rem Runs the native development window from the repository root. Owner: Majid.
cd /d "%~dp0"
python tools/dev.py run-desktop
exit /b %errorlevel%
