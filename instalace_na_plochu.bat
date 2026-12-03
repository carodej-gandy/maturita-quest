@echo off
setlocal
title Maturita Quest 2027 - instalace
cd /d "%~dp0"

echo ============================================
echo    MATURITA QUEST 2027 - instalace
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [CHYBA] Node.js neni nainstalovany.
  echo Stahni LTS verzi z https://nodejs.org a spust tento soubor znovu.
  goto :fail
)
node -e "const [a,b]=process.versions.node.split('.').map(Number); process.exit(a>22 || (a===22 && b>=12) ? 0 : 1)"
if errorlevel 1 (
  echo [CHYBA] Node.js je moc stary. Potrebujes aspon verzi 22.12.
  goto :fail
)

echo [1/4] Instaluji knihovny - npm install ...
call npm install --no-audit --no-fund
if errorlevel 1 goto :fail

echo [2/4] Stahuji Electron ...
node node_modules\electron\install.js
if errorlevel 1 goto :fail

echo [3/4] Sestavuji aplikaci ...
call npm run build
if errorlevel 1 goto :fail

echo [4/4] Vytvarim zastupce na plose ...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\create-shortcut.ps1"
if errorlevel 1 goto :fail

echo.
echo HOTOVO. Aplikaci spustis zastupcem "Maturita Quest 2027" na plose.
if /i not "%~1"=="/nopause" pause
exit /b 0

:fail
echo.
echo Instalace se nepovedla - chybovou hlasku najdes vyse.
if /i not "%~1"=="/nopause" pause
exit /b 1
