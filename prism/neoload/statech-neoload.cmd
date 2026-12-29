@echo off
setlocal DisableDelayedExpansion
set "jvm=%~1"
if /i "%~nx1"=="javaw.exe" if exist "%~dp1java.exe" set "jvm=%~dp1java.exe"
if not defined jvm goto first
if not exist "%jvm%" goto first
if exist "%jvm%\*" goto first
"%jvm%" -jar "%~dp0statech-neoload.jar" https://raw.githubusercontent.com/RamzesBul/StaTech-Packwiz/main/pack.toml
exit /b %errorlevel%
:first
if exist "%~dp0neoload.log" (
  echo [NeoLoad] Select Java 21 in Prism before launching.
  exit /b 1
)
echo [NeoLoad] Waiting for Prism to select Java. Using bundled profile on first launch.
exit /b 0
