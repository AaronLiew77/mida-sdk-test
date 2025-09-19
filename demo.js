const express = require('express');
const Mida = require('mida-node');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Initialize Mida with a demo project key
// Note: You'll need to replace this with your actual Mida project key
const mida = new Mida('DmzK8bq4RAADxREn0x57aj');
console.log(mida);

// Store user sessions (in a real app, use proper session management)
const userSessions = new Map();

// Generate a random user ID for demo purposes
function generateUserId() {
    return 'user_' + Math.random().toString(36).substr(2, 9);
}

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Get or create user session
app.get('/api/user', (req, res) => {
    let userId = req.query.userId;
    if (!userId || !userSessions.has(userId)) {
        userId = generateUserId();
        userSessions.set(userId, {
            id: userId,
            attributes: {},
            events: []
        });
    }
    
    res.json({
        userId: userId,
        user: userSessions.get(userId)
    });
});

// A/B Testing - Get experiment version
app.get('/api/experiment/:experimentKey', async (req, res) => {
    try {
        const { experimentKey } = req.params;
        const { userId } = req.query;
        
        if (!userId) {
            return res.status(400).json({ error: 'User ID is required' });
        }

        console.log(`Getting experiment ${experimentKey} for user ${userId}`);
        console.log(`Sending to Mida API: experiment_key=${experimentKey}, distinct_id=${userId}`);
        const version = await mida.getExperiment(experimentKey, userId);
        console.log(`Mida API response: ${version}`);
        
        res.json({
            experimentKey,
            userId,
            version: version || 'No experiment found',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Experiment error:', error.message);
        res.status(500).json({ 
            error: 'Failed to get experiment',
            message: error.message 
        });
    }
});

// Event Tracking - Log an event
app.post('/api/event', async (req, res) => {
    try {
        const { eventName, userId, properties = {} } = req.body;
        
        if (!eventName || !userId) {
            return res.status(400).json({ error: 'Event name and user ID are required' });
        }

        console.log(`Logging event ${eventName} for user ${userId}`, properties);
        await mida.setEvent(eventName, userId, properties);
        
        // Store event in session for demo purposes
        if (userSessions.has(userId)) {
            userSessions.get(userId).events.push({
                name: eventName,
                properties,
                timestamp: new Date().toISOString()
            });
        }
        
        res.json({
            success: true,
            eventName,
            userId,
            properties,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Event tracking error:', error.message);
        res.status(500).json({ 
            error: 'Failed to log event',
            message: error.message 
        });
    }
});

// User Attributes - Set user attributes
app.post('/api/attributes', async (req, res) => {
    try {
        const { userId, attributes } = req.body;
        
        if (!userId || !attributes) {
            return res.status(400).json({ error: 'User ID and attributes are required' });
        }

        console.log(`Setting attributes for user ${userId}`, attributes);
        await mida.setAttribute(userId, attributes);
        
        // Store attributes in session for demo purposes
        if (userSessions.has(userId)) {
            userSessions.get(userId).attributes = {
                ...userSessions.get(userId).attributes,
                ...attributes
            };
        }
        
        res.json({
            success: true,
            userId,
            attributes,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Attributes error:', error.message);
        res.status(500).json({ 
            error: 'Failed to set attributes',
            message: error.message 
        });
    }
});

// Feature Flags - Check if feature is enabled
app.get('/api/feature/:featureKey', async (req, res) => {
    try {
        const { featureKey } = req.params;
        const { userId } = req.query;
        
        if (!userId) {
            return res.status(400).json({ error: 'User ID is required' });
        }

        console.log(`Checking feature ${featureKey} for user ${userId}`);
        const isEnabled = await mida.isFeatureEnabled(featureKey);
        console.log("enabled", isEnabled);
        
        res.json({
            featureKey,
            userId,
            isEnabled,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Feature flag error:', error.message);
        res.status(500).json({ 
            error: 'Failed to check feature flag',
            message: error.message 
        });
    }
});

// Feature Flags - Reload feature flags
app.post('/api/features/reload', async (req, res) => {
    try {
        const { userId } = req.body;
        
        console.log(`Reloading feature flags for user ${userId}`);
        await mida.onFeatureFlags(userId);
        
        res.json({
            success: true,
            userId,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Feature flags reload error:', error.message);
        res.status(500).json({ 
            error: 'Failed to reload feature flags',
            message: error.message 
        });
    }
});

// Get user session data
app.get('/api/session/:userId', (req, res) => {
    const { userId } = req.params;
    const user = userSessions.get(userId);
    
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
});

// Demo data endpoint
app.get('/api/demo-data', (req, res) => {
    res.json({
        experiments: [
            { key: 'button-color', name: 'Button Color Test' },
            { key: 'pricing-page', name: 'Pricing Page Layout' },
            { key: 'checkout-flow', name: 'Checkout Flow Optimization' }
        ],
        features: [
            { key: 'new-dashboard', name: 'New Dashboard UI' },
            { key: 'advanced-analytics', name: 'Advanced Analytics' },
            { key: 'dark-mode', name: 'Dark Mode' },
            { key: 'premium-features', name: 'Premium Features' }
        ],
        events: [
            { name: 'page_view', description: 'User viewed a page' },
            { name: 'button_click', description: 'User clicked a button' },
            { name: 'purchase', description: 'User made a purchase' },
            { name: 'signup', description: 'User signed up' }
        ]
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Mida Demo Server running on http://localhost:${PORT}`);
    console.log(`📊 Open your browser and navigate to the URL above to test the features`);
    console.log(`\n🔧 To use with real Mida data:`);
    console.log(`1. Get your project key from https://mida.so`);
    console.log(`2. Replace 'demo-project-key' in demo.js with your actual key`);
    console.log(`3. Restart the server\n`);
});
