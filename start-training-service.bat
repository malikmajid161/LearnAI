@echo off
setlocal
rem Starts the LearnAI training service on this laptop so the Training Lab can train real models.
cd /d "%~dp0services\training"
where python >nul 2>&1
if errorlevel 1 (
  echo Python is needed once. Installing it now, please wait and say Yes if Windows asks.
  winget install -e --id Python.Python.3.12 --accept-package-agreements --accept-source-agreements
  echo.
  echo When the installation has finished, close this window and double-click start-training-service again.
  pause
  exit /b 1
)
echo Installing what the training service needs. The first time this is a large download, please wait.
python -m pip install -q -r requirements.txt
if errorlevel 1 (
  echo Could not install the requirements. Check the internet connection and try again.
  pause
  exit /b 1
)
echo.
echo Training service is running on this laptop. Keep this window open while students train models.
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
pause
