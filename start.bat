@echo off
echo ========================================
echo    Bulk Mail Studio
echo ========================================
echo.
echo Installing dependencies...
call npm run install-all
echo.
echo Starting servers...
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Press Ctrl+C to stop
echo ========================================
call npm run dev

