const MidaStressTest = require('./stress-test');
const fs = require('fs');
const path = require('path');

class TestRunner {
    constructor() {
        this.config = this.loadConfig();
        this.results = [];
    }

    loadConfig() {
        try {
            const configPath = path.join(__dirname, 'test-config.json');
            return JSON.parse(fs.readFileSync(configPath, 'utf8'));
        } catch (error) {
            console.error('Failed to load test config:', error.message);
            return null;
        }
    }

    async runTestSuite() {
        if (!this.config) {
            console.error('❌ No test configuration found');
            return;
        }

        console.log('🧪 Mida SDK Comprehensive Test Suite');
        console.log('=====================================\n');

        // Run predefined stress test configurations
        for (const [configName, config] of Object.entries(this.config.stressTestConfigs)) {
            console.log(`\n📊 Running ${configName.toUpperCase()} test: ${config.description}`);
            console.log('─'.repeat(50));
            
            const stressTest = new MidaStressTest();
            const startTime = Date.now();
            
            try {
                await stressTest.runStressTest(config);
                const duration = Date.now() - startTime;
                
                this.results.push({
                    configName,
                    config,
                    duration,
                    results: stressTest.results,
                    timestamp: new Date().toISOString()
                });
                
                console.log(`✅ ${configName} test completed in ${(duration / 1000).toFixed(2)}s`);
            } catch (error) {
                console.error(`❌ ${configName} test failed:`, error.message);
            }
        }

        // Run specific test scenarios
        console.log('\n🎯 Running Specific Test Scenarios');
        console.log('─'.repeat(50));
        
        for (const scenario of this.config.testScenarios) {
            console.log(`\n🔬 Running scenario: ${scenario.name}`);
            console.log(`   ${scenario.description}`);
            
            const stressTest = new MidaStressTest();
            const startTime = Date.now();
            
            try {
                await stressTest.runStressTest(scenario);
                const duration = Date.now() - startTime;
                
                this.results.push({
                    configName: scenario.name,
                    config: scenario,
                    duration,
                    results: stressTest.results,
                    timestamp: new Date().toISOString()
                });
                
                console.log(`✅ ${scenario.name} completed in ${(duration / 1000).toFixed(2)}s`);
            } catch (error) {
                console.error(`❌ ${scenario.name} failed:`, error.message);
            }
        }

        // Generate comprehensive report
        this.generateComprehensiveReport();
    }

    generateComprehensiveReport() {
        console.log('\n📈 Generating Comprehensive Test Report...');
        
        // Create reports directory if it doesn't exist
        const reportsDir = path.join(__dirname, 'reports');
        if (!fs.existsSync(reportsDir)) {
            fs.mkdirSync(reportsDir, { recursive: true });
        }
        
        // Generate timestamped filename
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0] + '_' + 
                         new Date().toISOString().replace(/[:.]/g, '-').split('T')[1].split('.')[0];
        const filename = `comprehensive-test-${timestamp}.html`;
        const reportPath = path.join(reportsDir, filename);
        
        const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Mida SDK Comprehensive Test Report</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            max-width: 1400px;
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
        .test-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin-bottom: 40px;
        }
        .test-card {
            background: #f8fafc;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid #3b82f6;
        }
        .test-card h3 {
            margin-top: 0;
            color: #1e293b;
        }
        .metric {
            display: flex;
            justify-content: space-between;
            margin: 10px 0;
            padding: 5px 0;
            border-bottom: 1px solid #e5e7eb;
        }
        .metric:last-child {
            border-bottom: none;
        }
        .metric-label {
            color: #64748b;
        }
        .metric-value {
            font-weight: bold;
            color: #1e293b;
        }
        .success { color: #10b981; }
        .warning { color: #f59e0b; }
        .error { color: #ef4444; }
        .chart-container {
            margin: 30px 0;
            height: 400px;
        }
        .summary-stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 40px;
        }
        .stat-card {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            border-radius: 8px;
            text-align: center;
        }
        .stat-value {
            font-size: 2rem;
            font-weight: bold;
            margin-bottom: 5px;
        }
        .stat-label {
            opacity: 0.9;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🧪 Mida SDK Comprehensive Test Report</h1>
            <p>Generated on ${new Date().toLocaleString()}</p>
            <p>Total Test Configurations: ${this.results.length}</p>
        </div>

        <div class="summary-stats">
            <div class="stat-card">
                <div class="stat-value">${this.results.reduce((sum, r) => sum + r.results.summary.totalRequests, 0)}</div>
                <div class="stat-label">Total Requests</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${this.results.reduce((sum, r) => sum + r.results.summary.successfulRequests, 0)}</div>
                <div class="stat-label">Successful Requests</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${(this.results.reduce((sum, r) => sum + r.results.summary.averageResponseTime, 0) / this.results.length).toFixed(2)}ms</div>
                <div class="stat-label">Avg Response Time</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${(this.results.reduce((sum, r) => sum + r.results.summary.requestsPerSecond, 0) / this.results.length).toFixed(2)}</div>
                <div class="stat-label">Avg RPS</div>
            </div>
        </div>

        <div class="test-grid">
            ${this.results.map(result => `
                <div class="test-card">
                    <h3>${result.configName}</h3>
                    <div class="metric">
                        <span class="metric-label">Duration:</span>
                        <span class="metric-value">${(result.duration / 1000).toFixed(2)}s</span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Total Requests:</span>
                        <span class="metric-value">${result.results.summary.totalRequests}</span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Success Rate:</span>
                        <span class="metric-value ${result.results.summary.failedRequests === 0 ? 'success' : 'warning'}">
                            ${((result.results.summary.successfulRequests / result.results.summary.totalRequests) * 100).toFixed(2)}%
                        </span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Avg Response Time:</span>
                        <span class="metric-value">${result.results.summary.averageResponseTime.toFixed(2)}ms</span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Max Response Time:</span>
                        <span class="metric-value">${result.results.summary.maxResponseTime}ms</span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Requests/Second:</span>
                        <span class="metric-value">${result.results.summary.requestsPerSecond.toFixed(2)}</span>
                    </div>
                </div>
            `).join('')}
        </div>

        <div class="chart-container">
            <canvas id="responseTimeComparison"></canvas>
        </div>

        <div class="chart-container">
            <canvas id="successRateComparison"></canvas>
        </div>

        <div class="chart-container">
            <canvas id="throughputComparison"></canvas>
        </div>
    </div>

    <script>
        // Response Time Comparison Chart
        const responseTimeCtx = document.getElementById('responseTimeComparison').getContext('2d');
        const testNames = ${JSON.stringify(this.results.map(r => r.configName))};
        const avgResponseTimes = ${JSON.stringify(this.results.map(r => r.results.summary.averageResponseTime))};
        const maxResponseTimes = ${JSON.stringify(this.results.map(r => r.results.summary.maxResponseTime))};
        
        new Chart(responseTimeCtx, {
            type: 'bar',
            data: {
                labels: testNames,
                datasets: [{
                    label: 'Average Response Time (ms)',
                    data: avgResponseTimes,
                    backgroundColor: 'rgba(59, 130, 246, 0.8)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 2
                }, {
                    label: 'Max Response Time (ms)',
                    data: maxResponseTimes,
                    backgroundColor: 'rgba(239, 68, 68, 0.8)',
                    borderColor: 'rgba(239, 68, 68, 1)',
                    borderWidth: 2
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
                    }
                }
            }
        });

        // Success Rate Comparison Chart
        const successRateCtx = document.getElementById('successRateComparison').getContext('2d');
        const successRates = ${JSON.stringify(this.results.map(r => 
            (r.results.summary.successfulRequests / r.results.summary.totalRequests) * 100
        ))};
        
        new Chart(successRateCtx, {
            type: 'bar',
            data: {
                labels: testNames,
                datasets: [{
                    label: 'Success Rate (%)',
                    data: successRates,
                    backgroundColor: successRates.map(rate => 
                        rate >= 95 ? 'rgba(16, 185, 129, 0.8)' : 
                        rate >= 90 ? 'rgba(245, 158, 11, 0.8)' : 
                        'rgba(239, 68, 68, 0.8)'
                    ),
                    borderColor: successRates.map(rate => 
                        rate >= 95 ? 'rgba(16, 185, 129, 1)' : 
                        rate >= 90 ? 'rgba(245, 158, 11, 1)' : 
                        'rgba(239, 68, 68, 1)'
                    ),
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

        // Throughput Comparison Chart
        const throughputCtx = document.getElementById('throughputComparison').getContext('2d');
        const throughputs = ${JSON.stringify(this.results.map(r => r.results.summary.requestsPerSecond))};
        
        new Chart(throughputCtx, {
            type: 'bar',
            data: {
                labels: testNames,
                datasets: [{
                    label: 'Requests Per Second',
                    data: throughputs,
                    backgroundColor: 'rgba(139, 92, 246, 0.8)',
                    borderColor: 'rgba(139, 92, 246, 1)',
                    borderWidth: 2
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
                            text: 'Requests Per Second'
                        }
                    }
                }
            }
        });
    </script>
</body>
</html>`;

        fs.writeFileSync(reportPath, html);
        console.log(`\n📊 Comprehensive report generated: ${reportPath}`);
        console.log(`🌐 Open in browser: file://${reportPath}`);
    }
}

// CLI interface
if (require.main === module) {
    const runner = new TestRunner();
    runner.runTestSuite().catch(console.error);
}

module.exports = TestRunner;
