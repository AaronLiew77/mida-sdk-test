const express = require('express');
const path = require('path');
const WebSocket = require('ws');
const axios = require('axios');

class LiveMonitorHTTP {
    constructor(projectKey = 'DmzK8bq4RAADxREn0x57aj', port = 3003) {
        this.projectKey = projectKey;
        this.port = port;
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
            user_agent: 'LiveMonitorHTTP/1.0',
            ...(event === 'purchase' && {
                revenue: Math.random() * 1000,
                currency: 'USD',
                quantity: Math.floor(Math.random() * 5) + 1
            }),
            ...(event === 'signup' && {
                source: 'live_monitor_http',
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

    // Measure HTTP request performance and broadcast results
    async measureHTTPRequest(url, method = 'GET', data = null, testType, methodName) {
        const start = Date.now();
        const requestId = Math.random().toString(36).substr(2, 9);
        
        try {
            let response;
            if (method === 'GET') {
                response = await axios.get(url);
            } else if (method === 'POST') {
                response = await axios.post(url, data, {
                    headers: { 'Content-Type': 'application/json' }
                });
            }
            
            const duration = Date.now() - start;
            
            const performanceData = {
                testType,
                methodName,
                duration,
                timestamp: new Date().toISOString(),
                success: true,
                requestId,
                url,
                method,
                statusCode: response.status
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

            return { success: true, result: response.data, duration, requestId };
        } catch (error) {
            const duration = Date.now() - start;
            
            const performanceData = {
                testType,
                methodName,
                duration,
                timestamp: new Date().toISOString(),
                success: false,
                error: error.message,
                requestId,
                url,
                method,
                statusCode: error.response?.status || 0
            };

            this.testResults.performance.responseTimes.push(performanceData);
            this.testResults.performance.errors.push({
                testType,
                methodName,
                error: error.message,
                timestamp: new Date().toISOString(),
                requestId,
                url,
                method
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

    // Test experiment requests via HTTP
    async testExperiments(count = 100) {
        console.log(`🧪 Testing ${count} experiment requests (HTTP)...`);
        
        for (let i = 0; i < count; i++) {
            if (!this.isRunning) break;
            
            const userId = this.generateUserId();
            const experimentKey = this.generateExperimentKey();
            const url = `http://localhost:3000/api/experiment/${experimentKey}?userId=${userId}`;
            
            const result = await this.measureHTTPRequest(
                url,
                'GET',
                null,
                'experiment',
                'getExperiment'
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

    // Test event tracking via HTTP
    async testEvents(count = 100) {
        console.log(`📊 Testing ${count} event tracking requests (HTTP)...`);
        
        for (let i = 0; i < count; i++) {
            if (!this.isRunning) break;
            
            const userId = this.generateUserId();
            const { event, properties } = this.generateEventData();
            const url = 'http://localhost:3000/api/event';
            const data = {
                eventName: event,
                userId,
                properties
            };
            
            const result = await this.measureHTTPRequest(
                url,
                'POST',
                data,
                'event',
                'setEvent'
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

    // Test user attributes via HTTP
    async testAttributes(count = 50) {
        console.log(`👤 Testing ${count} user attribute requests (HTTP)...`);
        
        for (let i = 0; i < count; i++) {
            if (!this.isRunning) break;
            
            const userId = this.generateUserId();
            const attributes = this.generateUserAttributes();
            const url = 'http://localhost:3000/api/attributes';
            const data = {
                userId,
                attributes
            };
            
            const result = await this.measureHTTPRequest(
                url,
                'POST',
                data,
                'attributes',
                'setAttribute'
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

    // Test feature flags via HTTP
    async testFeatures(count = 100) {
        console.log(`🚩 Testing ${count} feature flag requests (HTTP)...`);
        
        for (let i = 0; i < count; i++) {
            if (!this.isRunning) break;
            
            const userId = this.generateUserId();
            const featureKey = this.generateFeatureKey();
            const url = `http://localhost:3000/api/feature/${featureKey}?userId=${userId}`;
            
            const result = await this.measureHTTPRequest(
                url,
                'GET',
                null,
                'feature',
                'isFeatureEnabled'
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
        
        console.log('🚀 Starting Live HTTP Stress Test...\n');
        console.log('📊 Open http://localhost:' + this.port + ' to view live results\n');
        console.log('🌐 Make sure your demo server is running on http://localhost:3000\n');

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
            res.sendFile(path.join(__dirname, 'live-monitor-http.html'));
        });

        this.app.get('/api/status', (req, res) => {
            res.json({
                isRunning: this.isRunning,
                summary: this.calculateSummary(),
                projectKey: this.projectKey
            });
        });

        // API endpoints that the browser will call
        this.app.get('/api/test/experiment/:experimentKey', (req, res) => {
            const { experimentKey } = req.params;
            const { userId } = req.query;
            
            // Simulate the Mida SDK call
            setTimeout(() => {
                res.json({
                    experimentKey,
                    userId,
                    version: Math.random() > 0.5 ? 'A' : 'B',
                    timestamp: new Date().toISOString()
                });
            }, Math.random() * 100 + 50); // Random delay 50-150ms
        });

        this.app.post('/api/test/event', express.json(), (req, res) => {
            const { eventName, userId, properties } = req.body;
            
            setTimeout(() => {
                res.json({
                    success: true,
                    eventName,
                    userId,
                    properties,
                    timestamp: new Date().toISOString()
                });
            }, Math.random() * 100 + 50);
        });

        this.app.post('/api/test/attributes', express.json(), (req, res) => {
            const { userId, attributes } = req.body;
            
            setTimeout(() => {
                res.json({
                    success: true,
                    userId,
                    attributes,
                    timestamp: new Date().toISOString()
                });
            }, Math.random() * 100 + 50);
        });

        this.app.get('/api/test/feature/:featureKey', (req, res) => {
            const { featureKey } = req.params;
            const { userId } = req.query;
            
            setTimeout(() => {
                res.json({
                    featureKey,
                    userId,
                    isEnabled: Math.random() > 0.3, // 70% chance enabled
                    timestamp: new Date().toISOString()
                });
            }, Math.random() * 100 + 50);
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
            console.log('🌐 Make sure your demo server is running on http://localhost:3000');
        });
    }
}

// CLI interface
if (require.main === module) {
    const monitor = new LiveMonitorHTTP();
    monitor.start();
}

module.exports = LiveMonitorHTTP;
