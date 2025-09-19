const axios = require('axios');
const fs = require('fs');
const path = require('path');

class MidaStressTest {
    constructor(baseUrl = 'http://localhost:3000') {
        this.baseUrl = baseUrl;
        this.results = {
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
        this.endTime = null;
    }

    // Generate random user ID
    generateUserId() {
        return 'stress_user_' + Math.random().toString(36).substr(2, 9);
    }

    // Generate random experiment key
    generateExperimentKey() {
        const experiments = ['mida_test1', 'pricing-page', 'checkout-flow', 'header-design', 'cta-text'];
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
            user_agent: 'StressTest/1.0',
            ...(event === 'purchase' && {
                revenue: Math.random() * 1000,
                currency: 'USD',
                quantity: Math.floor(Math.random() * 5) + 1
            }),
            ...(event === 'signup' && {
                source: 'stress_test',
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

    // Measure request performance
    async measureRequest(requestFn, testType) {
        const start = Date.now();
        try {
            const result = await requestFn();
            const duration = Date.now() - start;
            
            this.results.performance.responseTimes.push({
                testType,
                duration,
                timestamp: new Date().toISOString(),
                success: true
            });

            this.results.summary.successfulRequests++;
            return { success: true, result, duration };
        } catch (error) {
            const duration = Date.now() - start;
            
            this.results.performance.responseTimes.push({
                testType,
                duration,
                timestamp: new Date().toISOString(),
                success: false,
                error: error.message
            });

            this.results.performance.errors.push({
                testType,
                error: error.message,
                timestamp: new Date().toISOString()
            });

            this.results.summary.failedRequests++;
            return { success: false, error: error.message, duration };
        } finally {
            this.results.summary.totalRequests++;
        }
    }

    // Test experiment requests
    async testExperiments(count = 100) {
        console.log(`🧪 Testing ${count} experiment requests...`);
        
        for (let i = 0; i < count; i++) {
            const userId = this.generateUserId();
            const experimentKey = this.generateExperimentKey();
            
            const result = await this.measureRequest(async () => {
                const response = await axios.get(`${this.baseUrl}/api/experiment/${experimentKey}?userId=${userId}`);
                return response.data;
            }, 'experiment');

            this.results.experiments.push({
                userId,
                experimentKey,
                ...result,
                timestamp: new Date().toISOString()
            });

            // Small delay to avoid overwhelming the server
            await new Promise(resolve => setTimeout(resolve, 10));
        }
    }

    // Test event tracking
    async testEvents(count = 100) {
        console.log(`📊 Testing ${count} event tracking requests...`);
        
        for (let i = 0; i < count; i++) {
            const userId = this.generateUserId();
            const { event, properties } = this.generateEventData();
            
            const result = await this.measureRequest(async () => {
                const response = await axios.post(`${this.baseUrl}/api/event`, {
                    eventName: event,
                    userId,
                    properties
                });
                return response.data;
            }, 'event');

            this.results.events.push({
                userId,
                eventName: event,
                properties,
                ...result,
                timestamp: new Date().toISOString()
            });

            await new Promise(resolve => setTimeout(resolve, 10));
        }
    }

    // Test user attributes
    async testAttributes(count = 50) {
        console.log(`👤 Testing ${count} user attribute requests...`);
        
        for (let i = 0; i < count; i++) {
            const userId = this.generateUserId();
            const attributes = this.generateUserAttributes();
            
            const result = await this.measureRequest(async () => {
                const response = await axios.post(`${this.baseUrl}/api/attributes`, {
                    userId,
                    attributes
                });
                return response.data;
            }, 'attributes');

            this.results.attributes.push({
                userId,
                attributes,
                ...result,
                timestamp: new Date().toISOString()
            });

            await new Promise(resolve => setTimeout(resolve, 10));
        }
    }

    // Test feature flags
    async testFeatures(count = 100) {
        console.log(`🚩 Testing ${count} feature flag requests...`);
        
        for (let i = 0; i < count; i++) {
            const userId = this.generateUserId();
            const featureKey = this.generateFeatureKey();
            
            const result = await this.measureRequest(async () => {
                const response = await axios.get(`${this.baseUrl}/api/feature/${featureKey}?userId=${userId}`);
                return response.data;
            }, 'feature');

            this.results.features.push({
                userId,
                featureKey,
                ...result,
                timestamp: new Date().toISOString()
            });

            await new Promise(resolve => setTimeout(resolve, 10));
        }
    }

    // Concurrent load test
    async concurrentLoadTest(concurrentUsers = 10, requestsPerUser = 10) {
        console.log(`⚡ Running concurrent load test: ${concurrentUsers} users, ${requestsPerUser} requests each...`);
        
        const promises = [];
        
        for (let user = 0; user < concurrentUsers; user++) {
            const userId = this.generateUserId();
            
            for (let req = 0; req < requestsPerUser; req++) {
                const testType = ['experiment', 'event', 'feature'][Math.floor(Math.random() * 3)];
                let requestFn;
                
                switch (testType) {
                    case 'experiment':
                        const expKey = this.generateExperimentKey();
                        requestFn = () => axios.get(`${this.baseUrl}/api/experiment/${expKey}?userId=${userId}`);
                        break;
                    case 'event':
                        const { event, properties } = this.generateEventData();
                        requestFn = () => axios.post(`${this.baseUrl}/api/event`, {
                            eventName: event,
                            userId,
                            properties
                        });
                        break;
                    case 'feature':
                        const featKey = this.generateFeatureKey();
                        requestFn = () => axios.get(`${this.baseUrl}/api/feature/${featKey}?userId=${userId}`);
                        break;
                }
                
                promises.push(this.measureRequest(requestFn, testType));
            }
        }
        
        await Promise.all(promises);
    }

    // Calculate performance metrics
    calculateMetrics() {
        const responseTimes = this.results.performance.responseTimes.map(r => r.duration);
        
        this.results.summary.averageResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
        this.results.summary.maxResponseTime = Math.max(...responseTimes);
        this.results.summary.minResponseTime = Math.min(...responseTimes);
        
        if (this.startTime && this.endTime) {
            const durationSeconds = (this.endTime - this.startTime) / 1000;
            this.results.summary.requestsPerSecond = this.results.summary.totalRequests / durationSeconds;
        }
    }

    // Generate HTML report
    generateReport(testName = 'stress-test') {
        this.calculateMetrics();
        
        // Create reports directory if it doesn't exist
        const reportsDir = path.join(__dirname, 'reports');
        if (!fs.existsSync(reportsDir)) {
            fs.mkdirSync(reportsDir, { recursive: true });
        }
        
        // Generate timestamped filename
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0] + '_' + 
                         new Date().toISOString().replace(/[:.]/g, '-').split('T')[1].split('.')[0];
        const filename = `${testName}-${timestamp}.html`;
        const reportPath = path.join(reportsDir, filename);
        
        const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Mida SDK Stress Test Report</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 10px;
            padding: 30px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            margin-bottom: 40px;
            padding-bottom: 20px;
            border-bottom: 2px solid #e5e7eb;
        }
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 40px;
        }
        .metric-card {
            background: #f8fafc;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid #3b82f6;
        }
        .metric-value {
            font-size: 2rem;
            font-weight: bold;
            color: #1e293b;
        }
        .metric-label {
            color: #64748b;
            margin-top: 5px;
        }
        .chart-container {
            margin: 30px 0;
            height: 400px;
        }
        .test-results {
            margin-top: 40px;
        }
        .test-section {
            margin-bottom: 30px;
            padding: 20px;
            background: #f8fafc;
            border-radius: 8px;
        }
        .success-rate {
            color: #10b981;
        }
        .error-rate {
            color: #ef4444;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🧪 Mida SDK Stress Test Report</h1>
            <p>Generated on ${new Date().toLocaleString()}</p>
        </div>

        <div class="metrics-grid">
            <div class="metric-card">
                <div class="metric-value">${this.results.summary.totalRequests}</div>
                <div class="metric-label">Total Requests</div>
            </div>
            <div class="metric-card">
                <div class="metric-value success-rate">${this.results.summary.successfulRequests}</div>
                <div class="metric-label">Successful Requests</div>
            </div>
            <div class="metric-card">
                <div class="metric-value error-rate">${this.results.summary.failedRequests}</div>
                <div class="metric-label">Failed Requests</div>
            </div>
            <div class="metric-card">
                <div class="metric-value">${this.results.summary.averageResponseTime.toFixed(2)}ms</div>
                <div class="metric-label">Avg Response Time</div>
            </div>
            <div class="metric-card">
                <div class="metric-value">${this.results.summary.maxResponseTime}ms</div>
                <div class="metric-label">Max Response Time</div>
            </div>
            <div class="metric-card">
                <div class="metric-value">${this.results.summary.requestsPerSecond.toFixed(2)}</div>
                <div class="metric-label">Requests/Second</div>
            </div>
        </div>

        <div class="chart-container">
            <canvas id="responseTimeChart"></canvas>
        </div>

        <div class="chart-container">
            <canvas id="successRateChart"></canvas>
        </div>

        <div class="test-results">
            <h2>Test Results by Type</h2>
            
            <div class="test-section">
                <h3>🧪 A/B Testing (Experiments)</h3>
                <p>Total Tests: ${this.results.experiments.length}</p>
                <p>Success Rate: ${((this.results.experiments.filter(r => r.success).length / this.results.experiments.length) * 100).toFixed(2)}%</p>
            </div>

            <div class="test-section">
                <h3>📊 Event Tracking</h3>
                <p>Total Events: ${this.results.events.length}</p>
                <p>Success Rate: ${((this.results.events.filter(r => r.success).length / this.results.events.length) * 100).toFixed(2)}%</p>
            </div>

            <div class="test-section">
                <h3>👤 User Attributes</h3>
                <p>Total Attribute Sets: ${this.results.attributes.length}</p>
                <p>Success Rate: ${((this.results.attributes.filter(r => r.success).length / this.results.attributes.length) * 100).toFixed(2)}%</p>
            </div>

            <div class="test-section">
                <h3>🚩 Feature Flags</h3>
                <p>Total Feature Checks: ${this.results.features.length}</p>
                <p>Success Rate: ${((this.results.features.filter(r => r.success).length / this.results.features.length) * 100).toFixed(2)}%</p>
            </div>
        </div>
    </div>

    <script>
        // Response Time Chart
        const responseTimeCtx = document.getElementById('responseTimeChart').getContext('2d');
        const responseTimes = ${JSON.stringify(this.results.performance.responseTimes.map(r => r.duration))};
        const timestamps = ${JSON.stringify(this.results.performance.responseTimes.map(r => new Date(r.timestamp).toLocaleTimeString()))};
        
        new Chart(responseTimeCtx, {
            type: 'line',
            data: {
                labels: timestamps,
                datasets: [{
                    label: 'Response Time (ms)',
                    data: responseTimes,
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Response Time (ms)'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Time'
                        }
                    }
                }
            }
        });

        // Success Rate Chart
        const successRateCtx = document.getElementById('successRateChart').getContext('2d');
        const testTypes = ['Experiments', 'Events', 'Attributes', 'Features'];
        const successRates = [
            ${((this.results.experiments.filter(r => r.success).length / this.results.experiments.length) * 100).toFixed(2)},
            ${((this.results.events.filter(r => r.success).length / this.results.events.length) * 100).toFixed(2)},
            ${((this.results.attributes.filter(r => r.success).length / this.results.attributes.length) * 100).toFixed(2)},
            ${((this.results.features.filter(r => r.success).length / this.results.features.length) * 100).toFixed(2)}
        ];

        new Chart(successRateCtx, {
            type: 'bar',
            data: {
                labels: testTypes,
                datasets: [{
                    label: 'Success Rate (%)',
                    data: successRates,
                    backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'],
                    borderColor: ['#059669', '#2563eb', '#d97706', '#7c3aed'],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        title: {
                            display: true,
                            text: 'Success Rate (%)'
                        }
                    }
                }
            }
        });
    </script>
</body>
</html>`;

        fs.writeFileSync(reportPath, html);
        console.log(`📊 Report generated: ${reportPath}`);
        console.log(`🌐 Open in browser: file://${reportPath}`);
        return reportPath;
    }

    // Run all stress tests
    async runStressTest(options = {}) {
        const {
            experiments = 100,
            events = 100,
            attributes = 50,
            features = 100,
            concurrentUsers = 10,
            requestsPerUser = 10,
            testName = 'stress-test'
        } = options;

        console.log('🚀 Starting Mida SDK Stress Test...\n');
        
        this.startTime = Date.now();

        try {
            // Sequential tests
            await this.testExperiments(experiments);
            await this.testEvents(events);
            await this.testAttributes(attributes);
            await this.testFeatures(features);

            // Concurrent load test
            await this.concurrentLoadTest(concurrentUsers, requestsPerUser);

        } catch (error) {
            console.error('❌ Stress test failed:', error.message);
        } finally {
            this.endTime = Date.now();
            const reportPath = this.generateReport(testName);
            
            console.log('\n✅ Stress test completed!');
            console.log(`\n📈 Summary:`);
            console.log(`   Total Requests: ${this.results.summary.totalRequests}`);
            console.log(`   Successful: ${this.results.summary.successfulRequests}`);
            console.log(`   Failed: ${this.results.summary.failedRequests}`);
            console.log(`   Avg Response Time: ${this.results.summary.averageResponseTime.toFixed(2)}ms`);
            console.log(`   Requests/Second: ${this.results.summary.requestsPerSecond.toFixed(2)}`);
        }
    }
}

// CLI interface
if (require.main === module) {
    const args = process.argv.slice(2);
    const options = {};

    // Parse command line arguments
    for (let i = 0; i < args.length; i += 2) {
        const key = args[i].replace('--', '');
        const value = parseInt(args[i + 1]) || args[i + 1];
        options[key] = value;
    }

    const stressTest = new MidaStressTest();
    stressTest.runStressTest(options);
}

module.exports = MidaStressTest;
