@echo off
setlocal
pushd "%~dp0" || exit /b 1
set "runner=python"
if exist ".venv\Scripts\python.exe" set "runner=.venv\Scripts\python.exe"
if defined SECURITY_STUDIO_PYTHON set "runner=%SECURITY_STUDIO_PYTHON%"
node tools\build.cjs && "%runner%" -B tools\verificar.py
set "rc=%errorlevel%"
popd
if /I not "%~1"=="--sin-pausa" pause
exit /b %rc%
