@echo off
echo 🚀 PayrollPro Setup Script for Windows
echo ========================================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

echo ✅ Node.js found
node --version

REM Install root dependencies
echo 📦 Installing root dependencies...
npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install root dependencies
    pause
    exit /b 1
)
echo ✅ Root dependencies installed

REM Install backend dependencies
echo 📦 Installing backend dependencies...
cd server
npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install backend dependencies
    pause
    exit /b 1
)
echo ✅ Backend dependencies installed

REM Install frontend dependencies
echo 📦 Installing frontend dependencies...
cd ..\client
npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install frontend dependencies
    pause
    exit /b 1
)
echo ✅ Frontend dependencies installed

cd ..

REM Create environment files if they don't exist
if not exist "server\.env" (
    echo 📝 Creating backend .env file...
    echo PORT=5000> server\.env
    echo JWT_SECRET=your-secret-key-change-in-production>> server\.env
    echo ✅ Backend .env file created
)

if not exist "client\.env" (
    echo 📝 Creating frontend .env file...
    echo REACT_APP_API_URL=http://localhost:5000/api> client\.env
    echo BROWSER=none>> client\.env
    echo HOST=0.0.0.0>> client\.env
    echo PORT=3000>> client\.env
    echo ✅ Frontend .env file created
)

echo.
echo 🎉 Setup completed successfully!
echo.
echo To start the application:
echo 1. Start the backend server:
echo    cd server ^&^& npm start
echo.
echo 2. In a new terminal, start the frontend:
echo    cd client ^&^& npm start
echo.
echo 3. Open your browser to http://localhost:3000
echo.
echo Default login credentials:
echo Username: admin
echo Password: admin123
echo.
echo Happy coding! 🚀
pause