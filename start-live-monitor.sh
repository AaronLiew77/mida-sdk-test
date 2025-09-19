#!/bin/bash

echo "🚀 Starting Mida SDK Live Monitor..."
echo ""

# Check if WebSocket dependency is installed
if [ ! -d "node_modules/ws" ]; then
    echo "📦 Installing WebSocket dependency..."
    npm install ws
    echo ""
fi

echo "🌐 Starting Live Monitor Server..."
echo "📊 Dashboard will be available at: http://localhost:3003"
echo "📡 WebSocket server running on: ws://localhost:3004"
echo ""
echo "🔧 To use:"
echo "1. Open http://localhost:3003 in your browser"
echo "2. Click 'Start Test' to begin live stress testing"
echo "3. Open browser DevTools → Network tab to see API calls"
echo "4. Watch real-time metrics and charts update"
echo ""
echo "Press Ctrl+C to stop the monitor"
echo ""

# Start the live monitor
node live-monitor.js
