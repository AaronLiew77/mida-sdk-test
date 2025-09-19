const Mida = require('mida-node');
const express = require('express');
const path = require('path');
const WebSocket = require('ws');

class LiveMonitor {
    constructor(projectKey = 'DmzK8bq4RAADxREn0x57aj', port = 3003) {
        this.projectKey = projectKey;
        this.port = port;
        this.mida = new Mida(projectKey);
        this.app = express();
        this.wss = null;
        this.testResults = {
            experiments: [],
            events: [],
            attributes: [],
            features: [],
            performance: {
                responseTimes: [],
                errors: [],
                throughput: []
            },
            summary: {
                totalRequests: 0,
                successfulRequests: 0,
                failedRequests: 0,
                averageResponseTime: 0,
                maxResponseTime: 0,
                minResponseTime: Infinity,
                requestsPerSecond: 0
            }
        };
        this.startTime = null;
        this.isRunning = false;
        this.clients = new Set();
    }

    // Generate random user ID
    generateUserId() {
        return 'live_user_' + Math.random().toString(36).substr(2, 9);
    }

    // Generate random experiment key
    generateExperimentKey() {
        const experiments = ['mida_test1', 'button-color', 'pricing-page', 'checkout-flow', 'header-design'];
        return experiments[Math.floor(Math.random() * experiments.length)];
    }

    // Generate random feature key
    generateFeatureKey() {
        const features = ['new-dashboard', 'advanced-analytics', 'dark-mode', 'premium-features', 'beta-ui'];
        return features[Math.floor(Math.random() * features.length)];
    }

    // Generate random event data
    generateEventData() {
        const events = ['page_view', 'button_click', 'purchase', 'signup', 'login', 'search', 'add_to_cart'];
        const event = events[Math.floor(Math.random() * events.length)];
        
        const properties = {
            page: '/test-page',
            timestamp: new Date().toISOString(),
            user_agent: 'LiveMonitor/1.0',
            ...(event === 'purchase' && {
                revenue: Math.random() * 1000,
                currency: 'USD',
                quantity: Math.floor(Math.random() * 5) + 1
            }),
            ...(event === 'signup' && {
                source: 'live_monitor',
                plan: ['free', 'premium', 'enterprise'][Math.floor(Math.random() * 3)]
            })
        };

        return { event, properties };
    }

    // Generate random user attributes
    generateUserAttributes() {
        const genders = ['male', 'female', 'other'];
        const companies = ['Apple Inc', 'Google LLC', 'Microsoft Corp', 'Amazon Inc', 'Meta Inc'];
        const plans = ['free', 'premium', 'enterprise'];
        
        return {
            gender: genders[Math.floor(Math.random() * genders.length)],
            company_name: companies[Math.floor(Math.random() * companies.length)],
            plan: plans[Math.floor(Math.random() * plans.length)],
            age: Math.floor(Math.random() * 50) + 18,
            country: ['US', 'CA', 'UK', 'DE', 'FR'][Math.floor(Math.random() * 5)],
            signup_date: new Date().toISOString()
        };
    }

    // Broadcast data to all connected clients
    broadcast(data) {
        const message = JSON.stringify(data);
        this.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(message);
            }
        });
    }

    // Measure SDK method performance and broadcast results
    async measureSDKCall(methodName, methodCall, testType) {
        const start = Date.now();
        const requestId = Math.random().toString(36).substr(2, 9);
        
        try {
            const result = await methodCall();
            const duration = Date.now() - start;
            
            const performanceData = {
                testType,
                methodName,
                duration,
                timestamp: new Date().toISOString(),
                success: true,
                requestId
            };

            this.testResults.performance.responseTimes.push(performanceData);
            this.testResults.summary.successfulRequests++;
            this.testResults.summary.totalRequests++;

            // Broadcast real-time update
            this.broadcast({
                type: 'request_complete',
                data: performanceData,
                summary: this.calculateSummary()
            });

            return { success: true, result, duration, requestId };
        } catch (error) {
            const duration = Date.now() - start;
            
            const performanceData = {
                testType,
                methodName,
                duration,
                timestamp: new Date().toISOString(),
                success: false,
                error: error.message,
                requestId
            };

            this.testResults.performance.responseTimes.push(performanceData);
            this.testResults.performance.errors.push({
                testType,
                methodName,
                error: error.message,
                timestamp: new Date().toISOString(),
                requestId
            });

            this.testResults.summary.failedRequests++;
            this.testResults.summary.totalRequests++;

            // Broadcast error update
            this.broadcast({
                type: 'request_error',
                data: performanceData,
                summary: this.calculateSummary()
            });

            return { success: false, error: error.message, duration, requestId };
        }
    }

    // Calculate summary statistics
    calculateSummary() {
        const responseTimes = this.testResults.performance.responseTimes.map(r => r.duration);
        
        if (responseTimes.length > 0) {
            this.testResults.summary.averageResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
            this.testResults.summary.maxResponseTime = Math.max(...responseTimes);
            this.testResults.summary.minResponseTime = Math.min(...responseTimes);
        }

        if (this.startTime) {
            const durationSeconds = (Date.now() - this.startTime) / 1000;
            this.testResults.summary.requestsPerSecond = this.testResults.summary.totalRequests / durationSeconds;
        }

        return this.testResults.summary;
    }

    // Test experiment requests
    async testExperiments(count = 100) {
        console.log(`🧪 Testing ${count} experiment requests (LIVE)...`);
        
        for (let i = 0; i < count; i++) {
            if (!this.isRunning) break;
            
            const userId = this.generateUserId();
            const experimentKey = this.generateExperimentKey();
            
            const result = await this.measureSDKCall(
                'getExperiment',
                () => this.mida.getExperiment(experimentKey, userId),
                'experiment'
            );

            this.testResults.experiments.push({
                userId,
                experimentKey,
                ...result,
                timestamp: new Date().toISOString()
            });

            // Small delay to avoid overwhelming the API
            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }

    // Test event tracking
    async testEvents(count = 100) {
        console.log(`📊 Testing ${count} event tracking requests (LIVE)...`);
        
        for (let i = 0; i < count; i++) {
            if (!this.isRunning) break;
            
            const userId = this.generateUserId();
            const { event, properties } = this.generateEventData();
            
            const result = await this.measureSDKCall(
                'setEvent',
                () => this.mida.setEvent(event, userId, properties),
                'event'
            );

            this.testResults.events.push({
                userId,
                eventName: event,
                properties,
                ...result,
                timestamp: new Date().toISOString()
            });

            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }

    // Test user attributes
    async testAttributes(count = 50) {
        console.log(`👤 Testing ${count} user attribute requests (LIVE)...`);
        
        for (let i = 0; i < count; i++) {
            if (!this.isRunning) break;
            
            const userId = this.generateUserId();
            const attributes = this.generateUserAttributes();
            
            const result = await this.measureSDKCall(
                'setAttribute',
                () => this.mida.setAttribute(userId, attributes),
                'attributes'
            );

            this.testResults.attributes.push({
                userId,
                attributes,
                ...result,
                timestamp: new Date().toISOString()
            });

            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }

    // Test feature flags
    async testFeatures(count = 100) {
        console.log(`🚩 Testing ${count} feature flag requests (LIVE)...`);
        
        for (let i = 0; i < count; i++) {
            if (!this.isRunning) break;
            
            const userId = this.generateUserId();
            const featureKey = this.generateFeatureKey();
            
            const result = await this.measureSDKCall(
                'isFeatureEnabled',
                () => this.mida.isFeatureEnabled(featureKey),
                'feature'
            );

            this.testResults.features.push({
                userId,
                featureKey,
                ...result,
                timestamp: new Date().toISOString()
            });

            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }

    // Start live stress test
    async startLiveTest(options = {}) {
        const {
            experiments = 100,
            events = 100,
            attributes = 50,
            features = 100
        } = options;

        if (this.isRunning) {
            console.log('❌ Test is already running!');
            return;
        }

        this.isRunning = true;
        this.startTime = Date.now();
        
        console.log('🚀 Starting Live Mida SDK Stress Test...\n');
        console.log('📊 Open http://localhost:' + this.port + ' to view live results\n');

        // Reset results
        this.testResults = {
            experiments: [],
            events: [],
            attributes: [],
            features: [],
            performance: {
                responseTimes: [],
                errors: [],
                throughput: []
            },
            summary: {
                totalRequests: 0,
                successfulRequests: 0,
                failedRequests: 0,
                averageResponseTime: 0,
                maxResponseTime: 0,
                minResponseTime: Infinity,
                requestsPerSecond: 0
            }
        };

        try {
            // Run tests sequentially with live updates
            await this.testExperiments(experiments);
            await this.testEvents(events);
            await this.testAttributes(attributes);
            await this.testFeatures(features);

        } catch (error) {
            console.error('❌ Live test failed:', error.message);
        } finally {
            this.isRunning = false;
            console.log('\n✅ Live test completed!');
            
            // Broadcast final results
            this.broadcast({
                type: 'test_complete',
                data: this.testResults,
                summary: this.calculateSummary()
            });
        }
    }

    // Stop live test
    stopTest() {
        this.isRunning = false;
        console.log('⏹️ Test stopped by user');
        
        this.broadcast({
            type: 'test_stopped',
            data: this.testResults,
            summary: this.calculateSummary()
        });
    }

    // Setup Express server
    setupServer() {
        this.app.get('/', (req, res) => {
            res.sendFile(path.join(__dirname, 'live-monitor.html'));
        });

        this.app.get('/api/status', (req, res) => {
            res.json({
                isRunning: this.isRunning,
                summary: this.calculateSummary(),
                projectKey: this.projectKey
            });
        });

        this.app.post('/api/start', express.json(), (req, res) => {
            const options = req.body;
            this.startLiveTest(options);
            res.json({ success: true, message: 'Test started' });
        });

        this.app.post('/api/stop', (req, res) => {
            this.stopTest();
            res.json({ success: true, message: 'Test stopped' });
        });
    }

    // Setup WebSocket server
    setupWebSocket() {
        this.wss = new WebSocket.Server({ port: this.port + 1 });
        
        this.wss.on('connection', (ws) => {
            console.log('📱 Client connected to live monitor');
            this.clients.add(ws);
            
            // Send current status
            ws.send(JSON.stringify({
                type: 'connection',
                data: {
                    isRunning: this.isRunning,
                    summary: this.calculateSummary(),
                    projectKey: this.projectKey
                }
            }));

            // Handle incoming messages
            ws.on('message', (message) => {
                try {
                    const data = JSON.parse(message);
                    if (data.type === 'start_test') {
                        console.log('🚀 Starting test from WebSocket...');
                        this.startLiveTest(data);
                    } else if (data.type === 'stop_test') {
                        console.log('⏹️ Stopping test from WebSocket...');
                        this.stopTest();
                    }
                } catch (error) {
                    console.error('Error handling WebSocket message:', error);
                }
            });

            ws.on('close', () => {
                console.log('📱 Client disconnected from live monitor');
                this.clients.delete(ws);
            });
        });
    }

    // Start the live monitor server
    start() {
        this.setupServer();
        this.setupWebSocket();
        
        this.app.listen(this.port, () => {
            console.log('🌐 Live Monitor Server running on http://localhost:' + this.port);
            console.log('📡 WebSocket server running on ws://localhost:' + (this.port + 1));
            console.log('📊 Open http://localhost:' + this.port + ' to view live stress test results');
        });
    }
}

// CLI interface
if (require.main === module) {
    const monitor = new LiveMonitor();
    monitor.start();
}

module.exports = LiveMonitor;
