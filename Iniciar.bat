@echo off
chcp 65001 >nul
title reels-3d
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 goto sinnode
py -3 -c "import sys" >nul 2>nul
if not errorlevel 1 goto abrir
python -c "import sys" >nul 2>nul
if not errorlevel 1 goto abrir
goto sinpython
:abrir
node web\servidor.mjs
echo.
echo La web se cerro. Si viste un error arriba, copialo.
pause
exit /b
:sinnode
echo Falta Node.js.
choice /c SN /m "Quieres que Windows lo instale ahora"
if errorlevel 2 goto manualnode
winget install -e --id OpenJS.NodeJS.LTS
goto otravez
:manualnode
echo Instalalo desde https://nodejs.org y vuelve a abrir este archivo.
pause
exit /b
:sinpython
echo Falta Python.
choice /c SN /m "Quieres que Windows lo instale ahora"
if errorlevel 2 goto manualpython
winget install -e --id Python.Python.3.13
goto otravez
:manualpython
echo Instalalo desde https://python.org y vuelve a abrir este archivo.
pause
exit /b
:otravez
echo.
echo Cierra esta ventana y abre Iniciar otra vez.
pause
