@echo off
setlocal

cd /d "%~dp0"

:: Set C compiler path (required for CGO with WebView build)
set CC=C:\msys64\mingw64\bin\gcc.exe

:: Build the web app in desktop mode (includes Luminka SDK)
echo [1/3] Building web app (desktop mode)...
pnpm -C ..\web build-desktop

:: Ensure dist folder is up to date with the built web app
echo [2/3] Copying web dist to desktop...
if exist dist rmdir /S /Q dist
xcopy /E /I /Y ..\web\dist dist >nul

:: Build the desktop binary (WebView mode)
echo [3/3] Building Go binary (WebView)...
go build -tags webview -ldflags "-H windowsgui" -o stickygator.exe .

:: Browser mode (opt-in):  go build -tags browser -ldflags "-H windowsgui" -o stickygator-browser.exe .

echo.
echo Build complete: stickygator.exe
echo.

endlocal
