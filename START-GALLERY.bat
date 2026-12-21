@echo off
REM BEYOND FORM - starts a small local web server and opens the gallery in the browser.
REM Uses Windows PowerShell (built into Windows) - no Python or Node.js needed.
REM An internet connection is needed (three.js and fonts load from the web).
cd /d "%~dp0"

echo "%~dp0" | find /i "\AppData\Local\Temp\" >nul
if %errorlevel%==0 (
  echo.
  echo   It looks like you opened this file directly from inside the ZIP.
  echo   Please first right-click the ZIP and choose "Extract All...",
  echo   then open the extracted BeyondForm-ToyoIto folder and run START-GALLERY.bat again.
  echo.
  pause
  goto :eof
)

if not exist "%~dp0index.html" (
  echo index.html not found next to this file. Please extract the whole ZIP first.
  pause
  goto :eof
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
if %errorlevel% neq 0 pause
