@echo off
setlocal
call "%~dp0run-learnai.bat" --source
exit /b %errorlevel%
