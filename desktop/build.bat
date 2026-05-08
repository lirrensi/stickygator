@echo off
setlocal

cd /d "%~dp0"

:: Set C compiler path (required for CGO with WebView build)
set CC=C:\msys64\mingw64\bin\gcc.exe

:: Ensure dist folder is up to date with the built web app
if exist dist rmdir /S /Q dist
xcopy /E /I /Y ..\web\dist dist

:: Build the desktop binary (WebView mode by default)
go build -tags webview -ldflags "-H windowsgui" -o stickygator.exe .

:: To build browser mode instead: go build -tags browser -ldflags "-H windowsgui" -o stickygator.exe .

endlocal
