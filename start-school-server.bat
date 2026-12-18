@echo off
setlocal
rem Starts the LearnAI school server on this laptop so other laptops on the same Wi-Fi can connect.
cd /d "%~dp0services\access"
where python >nul 2>&1
if errorlevel 1 (
  echo Python is not installed. Install Python 3.10 or newer from python.org and tick "Add python.exe to PATH".
  pause
  exit /b 1
)
python -m pip install -q -r requirements.txt
if errorlevel 1 (
  echo Could not install the server requirements. Check the internet connection and try again.
  pause
  exit /b 1
)
if not exist "data\learnai.sqlite3" (
  echo First run: creating the school. The teacher code and PIN are shown only once, so write them down.
  set /p SCHOOL=School name: 
  set /p TEACHER=Teacher name: 
  python -m app.admin add-school "%SCHOOL%" "%TEACHER%"
  echo.
  pause
)
netsh advfirewall firewall show rule name="LearnAI school server" >nul 2>&1
if errorlevel 1 (
  netsh advfirewall firewall add rule name="LearnAI school server" dir=in action=allow protocol=TCP localport=8100 profile=private,domain >nul 2>&1
  if errorlevel 1 echo Port 8100 could not be opened. Right-click this file and choose Run as administrator once.
)
echo.
echo Other laptops must be on the same Wi-Fi. In LearnAI choose "Connect to a school server" and type
echo   http://ADDRESS:8100
echo using one of these addresses (usually the one that starts with 192.168 or 10.):
ipconfig | findstr /R /C:"IPv4"
echo.
echo Keep this window open while students use the app. Do not let the laptop sleep.
python -m uvicorn app.main:app --host 0.0.0.0 --port 8100
pause
