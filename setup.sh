#!/bin/bash

echo "🚀 Setting up Mida.so Demo Application"
echo "======================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Create public directory if it doesn't exist
mkdir -p public

echo ""
echo "🎉 Setup complete!"
echo ""
echo "To run the demo:"
echo "  npm start"
echo ""
echo "Then open your browser to:"
echo "  http://localhost:3000"
echo ""
echo "🔧 Note: This demo uses a placeholder project key."
echo "   To use with real Mida data:"
echo "   1. Get your project key from https://mida.so"
echo "   2. Replace 'demo-project-key' in demo.js with your actual key"
echo "   3. Restart the server"
echo ""

