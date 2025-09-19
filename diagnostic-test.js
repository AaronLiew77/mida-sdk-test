const MidaStressTest = require('./stress-test');

class DiagnosticStressTest extends MidaStressTest {
    constructor(baseUrl = 'http://localhost:3000') {
        super(baseUrl);
        this.detailedLogs = [];
    }

    // Override measureRequest to add detailed logging
    async measureRequest(requestFn, testType) {
        const start = Date.now();
        const requestId = Math.random().toString(36).substr(2, 9);
        
        console.log(`🔍 [${requestId}] Starting ${testType} request at ${new Date().toISOString()}`);
        
        try {
            const result = await requestFn();
            const duration = Date.now() - start;
            
            console.log(`✅ [${requestId}] ${testType} completed in ${duration}ms`);
            
            this.detailedLogs.push({
                requestId,
                testType,
                duration,
                timestamp: new Date().toISOString(),
                success: true,
                phase: this.getCurrentPhase()
            });

            this.results.performance.responseTimes.push({
                testType,
                duration,
                timestamp: new Date().toISOString(),
                success: true,
                phase: this.getCurrentPhase()
            });

            this.results.summary.successfulRequests++;
            return { success: true, result, duration };
        } catch (error) {
            const duration = Date.now() - start;
            
            console.log(`❌ [${requestId}] ${testType} failed in ${duration}ms: ${error.message}`);
            
            this.detailedLogs.push({
                requestId,
                testType,
                duration,
                timestamp: new Date().toISOString(),
                success: false,
                error: error.message,
                phase: this.getCurrentPhase()
            });

            this.results.performance.responseTimes.push({
                testType,
                duration,
                timestamp: new Date().toISOString(),
                success: false,
                error: error.message,
                phase: this.getCurrentPhase()
            });

            this.results.performance.errors.push({
                testType,
                error: error.message,
                timestamp: new Date().toISOString(),
                phase: this.getCurrentPhase()
            });

            this.results.summary.failedRequests++;
            return { success: false, error: error.message, duration };
        } finally {
            this.results.summary.totalRequests++;
        }
    }

    getCurrentPhase() {
        if (this.results.experiments.length < 50) return 'experiments';
        if (this.results.events.length < 50) return 'events';
        if (this.results.attributes.length < 25) return 'attributes';
        if (this.results.features.length < 50) return 'features';
        return 'concurrent';
    }

    // Override concurrent load test to add more logging
    async concurrentLoadTest(concurrentUsers = 10, requestsPerUser = 10) {
        console.log(`⚡ Running concurrent load test: ${concurrentUsers} users, ${requestsPerUser} requests each...`);
        console.log(`📊 This will generate ${concurrentUsers * requestsPerUser} requests simultaneously`);
        
        const promises = [];
        const startTime = Date.now();
        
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
        
        console.log(`🚀 Firing ${promises.length} concurrent requests at ${new Date().toISOString()}`);
        await Promise.all(promises);
        const endTime = Date.now();
        console.log(`🏁 All concurrent requests completed in ${endTime - startTime}ms`);
    }

    // Generate diagnostic report
    generateDiagnosticReport() {
        this.calculateMetrics();
        
        // Analyze response time patterns by phase
        const phaseAnalysis = {};
        this.detailedLogs.forEach(log => {
            if (!phaseAnalysis[log.phase]) {
                phaseAnalysis[log.phase] = {
                    count: 0,
                    totalTime: 0,
                    minTime: Infinity,
                    maxTime: 0,
                    successCount: 0
                };
            }
            
            const phase = phaseAnalysis[log.phase];
            phase.count++;
            phase.totalTime += log.duration;
            phase.minTime = Math.min(phase.minTime, log.duration);
            phase.maxTime = Math.max(phase.maxTime, log.duration);
            if (log.success) phase.successCount++;
        });

        // Calculate averages
        Object.keys(phaseAnalysis).forEach(phase => {
            const p = phaseAnalysis[phase];
            p.avgTime = p.totalTime / p.count;
            p.successRate = (p.successCount / p.count) * 100;
        });

        console.log('\n📊 DIAGNOSTIC ANALYSIS');
        console.log('═'.repeat(50));
        Object.keys(phaseAnalysis).forEach(phase => {
            const p = phaseAnalysis[phase];
            console.log(`\n🔍 ${phase.toUpperCase()} PHASE:`);
            console.log(`   Requests: ${p.count}`);
            console.log(`   Avg Response Time: ${p.avgTime.toFixed(2)}ms`);
            console.log(`   Min Response Time: ${p.minTime}ms`);
            console.log(`   Max Response Time: ${p.maxTime}ms`);
            console.log(`   Success Rate: ${p.successRate.toFixed(2)}%`);
        });

        // Find the very fast requests (< 10ms)
        const veryFastRequests = this.detailedLogs.filter(log => log.duration < 10);
        console.log(`\n⚡ VERY FAST REQUESTS (< 10ms): ${veryFastRequests.length}`);
        if (veryFastRequests.length > 0) {
            console.log('   Sample fast requests:');
            veryFastRequests.slice(0, 5).forEach(log => {
                console.log(`   - ${log.testType}: ${log.duration}ms at ${log.timestamp} (${log.phase})`);
            });
        }

        // Check for patterns in fast requests
        const fastByPhase = {};
        veryFastRequests.forEach(log => {
            if (!fastByPhase[log.phase]) fastByPhase[log.phase] = 0;
            fastByPhase[log.phase]++;
        });
        
        console.log('\n📈 FAST REQUESTS BY PHASE:');
        Object.keys(fastByPhase).forEach(phase => {
            console.log(`   ${phase}: ${fastByPhase[phase]} fast requests`);
        });

        return phaseAnalysis;
    }

    // Override runStressTest to include diagnostics
    async runDiagnosticTest(options = {}) {
        const {
            experiments = 50,
            events = 50,
            attributes = 25,
            features = 50,
            concurrentUsers = 5,
            requestsPerUser = 5,
            testName = 'diagnostic-test'
        } = options;

        console.log('🔍 Starting Mida SDK Diagnostic Test...\n');
        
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
            console.error('❌ Diagnostic test failed:', error.message);
        } finally {
            this.endTime = Date.now();
            
            // Generate diagnostic analysis
            this.generateDiagnosticReport();
            
            // Generate normal report
            const reportPath = this.generateReport(testName);
            
            console.log('\n✅ Diagnostic test completed!');
            console.log(`📊 View detailed report: file://${reportPath}`);
        }
    }
}

// CLI interface
if (require.main === module) {
    const diagnosticTest = new DiagnosticStressTest();
    diagnosticTest.runDiagnosticTest().catch(console.error);
}

module.exports = DiagnosticStressTest;
