@echo off
echo 🚀 Starting PayrollPro Application
echo ==================================

echo Starting backend server...
start "PayrollPro Backend" cmd /k "cd server && npm start"

echo Waiting 5 seconds for backend to start...
timeout /t 5 /nobreak >nul

echo Starting frontend application...
start "PayrollPro Frontend" cmd /k "cd client && npm start"

echo.
echo 🎉 Both servers are starting!
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Login with: admin / admin123
echo.
echo Press any key to exit this window...
pause >nul