@echo off
setlocal

if /i "%~1"=="--source" goto source
if not "%~1"=="" (
    echo Usage: %~nx0 [--source]
    exit /b 2
)
rem A source checkout must run its current code, not an older portable build.
if exist "%~dp0app\src\main.tsx" goto source

if exist "%~dp0LearnAI.exe" (
    start "" "%~dp0LearnAI.exe"
    exit /b
)

if exist "%~dp0..\LearnAI.exe" (
    start "" "%~dp0..\LearnAI.exe"
    exit /b
)

:source
where npm.cmd >nul 2>&1
if errorlevel 1 (
    echo Install Node.js with npm to run LearnAI from source.
    exit /b 1
)

if not defined LOCALAPPDATA exit /b 1
for %%D in ("%~dp0.") do set "source=%%~fD"
if not exist "%source%\package-lock.json" exit /b 1
for %%D in ("%LOCALAPPDATA%\LearnAI\source-run") do set "run_dir=%%~fD"
if exist "%run_dir%\" if not exist "%run_dir%\.learnai-source-run" (
    echo The LearnAI runtime folder already exists and was created outside this launcher.
    exit /b 1
)

set "install_dependencies="
fc /b "%source%\package-lock.json" "%run_dir%\package-lock.json" >nul 2>&1
if errorlevel 1 set "install_dependencies=1"
robocopy "%source%" "%run_dir%" /MIR /XJ /R:1 /W:1 /NFL /NDL /NJH /NJS /NP /XD node_modules dist dist-electron .git /XF .git .learnai-source-run LearnAI.exe
if errorlevel 8 exit /b 1
type nul > "%run_dir%\.learnai-source-run"

pushd "%run_dir%" || exit /b 1
if not exist "node_modules\.bin\electron.cmd" set "install_dependencies=1"
if defined install_dependencies (
    call npm ci --prefer-offline --no-audit --no-fund
    if errorlevel 1 (
        popd
        exit /b 1
    )
)
call npm run electron:start --workspace @learnai/desktop
set "launch_exit=%errorlevel%"
popd
exit /b %launch_exit%
