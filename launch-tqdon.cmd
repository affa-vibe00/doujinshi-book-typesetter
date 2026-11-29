@echo off
setlocal
cd /d "%~dp0"
echo Starting TQDON server. This window stays open while the server is running.
echo Press Ctrl+C in this window to stop the server.
echo.
node scripts\serve-editor.js --open
if errorlevel 1 (
  echo.
  echo The server stopped with an error. Check the message above.
  pause
)
endlocal
