@echo off
setlocal

cd /d "%~dp0"

:: Ensure dist folder is up to date with the built web app
if exist dist rmdir /S /Q dist
xcopy /E /I /Y ..\web\dist dist

:: Build the desktop binary
go build -ldflags "-H windowsgui" -o stickygator.exe .

endlocal
