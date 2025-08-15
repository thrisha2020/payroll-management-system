#!/bin/bash

echo "🚀 PayrollPro Setup Script"
echo "=========================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js found: $(node --version)"

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd server
npm install
if [ $? -ne 0 ]; then
    echo "❌ Failed to install backend dependencies"
    exit 1
fi
echo "✅ Backend dependencies installed"

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd ../client
npm install
if [ $? -ne 0 ]; then
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi
echo "✅ Frontend dependencies installed"

# Create environment files if they don't exist
cd ..

if [ ! -f "server/.env" ]; then
    echo "📝 Creating backend .env file..."
    cat > server/.env << EOF
PORT=5000
JWT_SECRET=your-secret-key-change-in-production
EOF
    echo "✅ Backend .env file created"
fi

if [ ! -f "client/.env" ]; then
    echo "📝 Creating frontend .env file..."
    cat > client/.env << EOF
REACT_APP_API_URL=http://localhost:5000/api
BROWSER=none
HOST=0.0.0.0
PORT=3000
EOF
    echo "✅ Frontend .env file created"
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "To start the application:"
echo "1. Start the backend server:"
echo "   cd server && npm start"
echo ""
echo "2. In a new terminal, start the frontend:"
echo "   cd client && npm start"
echo ""
echo "3. Open your browser to http://localhost:3000"
echo ""
echo "Default login credentials:"
echo "Username: admin"
echo "Password: admin123"
echo ""
echo "Happy coding! 🚀"