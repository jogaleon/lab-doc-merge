@echo off
setlocal

cd /d "%~dp0"

echo Starting Lab Doc Merge server...
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js is not installed or is not available in PATH.
  echo Install Node.js LTS from https://nodejs.org/ and try again.
  echo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing dependencies...
  call npm.cmd install
  if errorlevel 1 (
    echo.
    echo ERROR: Failed to install dependencies.
    pause
    exit /b 1
  )
  echo.
)

echo Server will run at:
echo http://localhost:3456
echo.
echo Keep this window open while generating reports.
echo Press Ctrl+C to stop the server.
echo.

start "" "http://localhost:3456"
call npm.cmd start

echo.
echo Server stopped.
pause
