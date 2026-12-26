@echo off
setlocal
pushd "%~dp0" || exit /b 1
call npm.cmd run test:regression
set "run_status=%ERRORLEVEL%"
popd
if not "%run_status%"=="0" (
    echo.
    echo Regression tests did not pass. Review the output above.
    pause
)
exit /b %run_status%
