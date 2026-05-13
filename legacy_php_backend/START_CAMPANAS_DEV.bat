@echo off
cd /d "%~dp0"

where php >nul 2>nul
if errorlevel 1 (
  if exist "C:\xampp\php\php.exe" (
    set "PHP_BIN=C:\xampp\php\php.exe"
  ) else (
    echo PHP was not found on PATH and C:\xampp\php\php.exe does not exist.
    echo Install XAMPP or set PHP_BIN manually before running npm run dev.
    pause
    exit /b 1
  )
)

npm run dev
pause
