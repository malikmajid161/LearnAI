@echo off
setlocal
rem Starts the LearnAI school server on this laptop so other laptops on the same Wi-Fi can connect.
cd /d "%~dp0services\access"
where python >nul 2>&1
if errorlevel 1 (
  echo Python is needed once. Installing it now, please wait and say Yes if Windows asks.
  winget install -e --id Python.Python.3.12 --accept-package-agreements --accept-source-agreements
  echo.
  echo When the installation has finished, close this window and double-click start-school-server again.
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
  echo First time setup. After this you will see your TEACHER CODE and PIN. They appear only once: write them on paper or take a photo.
  set /p SCHOOL=Type your school name and press Enter: 
  set /p TEACHER=Type your name and press Enter: 
  python -m app.admin add-school "%SCHOOL%" "%TEACHER%"
  echo.
  pause
)
netsh advfirewall firewall show rule name="LearnAI school server" >nul 2>&1
if errorlevel 1 (
  netsh advfirewall firewall add rule name="LearnAI school server" dir=in action=allow protocol=TCP localport=8100 profile=private,domain >nul 2>&1
  if errorlevel 1 echo Port 8100 could not be opened. Right-click this file and choose Run as administrator once.
)
set "LAN="
for /f "usebackq delims=" %%A in (`powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\lan-address.ps1" 2^>nul`) do set "LAN=%%A"
if not exist "%~dp0app\dist\index.html" (
  echo The LearnAI app has not been built yet. Building it now, this takes a minute.
  where npm >nul 2>&1
  if errorlevel 1 (
    echo Node.js is needed once. Installing it now, please wait and say Yes if Windows asks.
    winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
    echo.
    echo When the installation has finished, close this window and double-click start-school-server again.
    pause
    exit /b 1
  )
  pushd "%~dp0"
  call npm install --silent
  call npm run build --workspace app
  popd
)
echo.
echo ================================================================
if defined LAN (
  echo   SHARE THIS LINK with students and the teacher:
  echo.
  echo        http://%LAN%:8100
  echo.
  echo   It was copied to the clipboard. Open it on any laptop or phone on the same Wi-Fi or hotspot.
  echo | set /p "=http://%LAN%:8100" | clip
) else (
  echo   Could not find a Wi-Fi address automatically. Connect to the Wi-Fi or turn on Mobile Hotspot, then run this file again.
  echo   Other addresses on this laptop:
  ipconfig | findstr /R /C:"IPv4"
)
echo ================================================================
echo.
echo Keep this window open while students use the app. Do not let the laptop sleep.
start "" "http://localhost:8100"
python -m uvicorn app.main:app --host 0.0.0.0 --port 8100
pause
