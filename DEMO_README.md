# Mida.so Demo Application

This is a comprehensive demo application that showcases all the features of the Mida.so Node.js SDK.

## 🚀 Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the demo:**
   ```bash
   npm start
   ```

3. **Open your browser:**
   Navigate to `http://localhost:3000`

## 🧪 What You Can Test

### A/B Testing
- Get experiment versions for different users
- Test experiment assignment consistency
- See how different users get different variants

### Event Tracking
- Log custom events (page views, clicks, purchases)
- Track revenue with purchase events
- Add custom properties to events

### User Attributes
- Set user-specific attributes
- Use attributes for personalization
- Track user metadata

### Feature Flags
- Check if features are enabled for users
- Reload feature flags dynamically
- Control feature rollouts

## 🔧 Using with Real Mida Data

1. **Get your project key:**
   - Sign up at [https://mida.so](https://mida.so)
   - Create a new project
   - Copy your project key

2. **Update the demo:**
   - Open `demo.js`
   - Replace `'demo-project-key'` with your actual project key
   - Restart the server

3. **Create experiments and features:**
   - Use the Mida dashboard to create experiments
   - Set up feature flags
   - Configure user attributes

## 📁 File Structure

```
mida-node/
├── index.js              # Mida SDK implementation
├── demo.js               # Express server with demo endpoints
├── public/
│   └── index.html        # Web interface for testing
├── package.json          # Dependencies and scripts
├── setup.sh              # Setup script
└── DEMO_README.md        # This file
```

## 🛠 API Endpoints

The demo server provides these endpoints:

- `GET /` - Web interface
- `GET /api/user` - Get or create user session
- `GET /api/experiment/:key` - Get experiment version
- `POST /api/event` - Log an event
- `POST /api/attributes` - Set user attributes
- `GET /api/feature/:key` - Check feature flag
- `POST /api/features/reload` - Reload feature flags
- `GET /api/session/:userId` - Get user session data

## 🎨 Features

- **Beautiful UI**: Modern, responsive web interface
- **Real-time Testing**: Test all features instantly
- **User Sessions**: Persistent user sessions for testing
- **Error Handling**: Clear error messages and debugging
- **Quick Demos**: One-click demo scenarios
- **JSON Responses**: See raw API responses

## 🔍 Debugging

- Check the browser console for client-side errors
- Check the terminal for server-side logs
- All API responses are displayed in the UI
- User sessions are stored in memory (resets on server restart)

## 📚 Next Steps

1. **Integrate into your app**: Use the SDK in your own Node.js application
2. **Create experiments**: Set up A/B tests in the Mida dashboard
3. **Track events**: Add event tracking to your user flows
4. **Use feature flags**: Control feature rollouts gradually
5. **Set user attributes**: Personalize experiences based on user data

Happy testing! 🎉

