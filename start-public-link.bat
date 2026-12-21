@echo off
setlocal
rem Gives the school server running on this laptop a temporary public HTTPS address, so devices
rem outside the Wi-Fi (a committee member's phone, a home laptop) can connect. Free, no account.
rem Start start-school-server.bat first and leave its window open.
where cloudflared >nul 2>&1
if errorlevel 1 (
  echo cloudflared is not installed. Install it once from:
  echo   https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/
  echo Or run in a new window:  winget install --id Cloudflare.cloudflared
  pause
  exit /b 1
)
echo Look for the line  https://something.trycloudflare.com  below.
echo Type that address in LearnAI under "Connect to a school server". It stops working when you close this window.
cloudflared tunnel --url http://localhost:8100
