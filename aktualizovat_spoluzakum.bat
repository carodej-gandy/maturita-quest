@echo off
cd /d "%~dp0"
echo Kontrola dat a build...
call npm test || goto :fail
call npm run build || goto :fail
git add -A
set /p MSG="Popis zmeny (napr. Test z VLAN): "
git commit -m "%MSG%"
git push || goto :fail
echo.
echo HOTOVO. Za 1-2 minuty se zmena objevi spoluzakum pri dalsim spusteni appky.
pause
exit /b 0
:fail
echo Neco selhalo - viz vyse.
pause
exit /b 1
