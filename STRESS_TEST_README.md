# Mida SDK Stress Testing Suite

A comprehensive stress testing suite for the Mida SDK with real-time monitoring, performance metrics, and visual reports.

## 🚀 Quick Start

1. **Start your demo server:**
   ```bash
   npm start
   ```

2. **Run a quick stress test:**
   ```bash
   npm run stress-test:light
   ```

3. **View the results:**
   - Reports are saved in the `reports/` folder with timestamps
   - Use `npm run reports` to list all available reports
   - Use `npm run reports:open` to open the latest report
   - Check console output for real-time stats

## 📊 Available Test Configurations

### Predefined Load Levels

| Test | Description | Requests | Concurrent Users | Use Case |
|------|-------------|----------|------------------|----------|
| `light` | Light load test | 175 total | 5 users | Development testing |
| `medium` | Medium load test | 350 total | 10 users | Moderate traffic simulation |
| `heavy` | Heavy load test | 1,600 total | 25 users | High traffic simulation |
| `extreme` | Extreme load test | 3,200 total | 50 users | Stress testing limits |

### Specific Test Scenarios

- **A/B Testing Stress**: Focus on experiment assignment performance
- **Event Tracking Burst**: High-frequency event logging test
- **Feature Flag Performance**: Test feature flag response times
- **Mixed Workload**: Realistic mixed API usage pattern

## 🛠️ Commands

```bash
# Run individual stress tests
npm run stress-test:light
npm run stress-test:medium
npm run stress-test:heavy
npm run stress-test:extreme

# Run comprehensive test suite
node test-runner.js

# Custom stress test with parameters
node stress-test.js --testName my-custom-test --experiments 200 --events 300 --features 100 --concurrentUsers 15

# Report management
npm run reports              # List all reports
npm run reports:open         # Open latest report
npm run reports:cleanup      # Clean up old reports
```

## 📈 What Gets Tested

### API Endpoints
- **A/B Testing**: `/api/experiment/:experimentKey`
- **Event Tracking**: `/api/event`
- **User Attributes**: `/api/attributes`
- **Feature Flags**: `/api/feature/:featureKey`

### Performance Metrics
- Response times (avg, min, max)
- Success/failure rates
- Requests per second (throughput)
- Concurrent user handling
- Error rates and types

### Test Data
- Random user IDs
- Realistic event properties
- Varied user attributes
- Multiple experiment/feature keys

## 📊 Reports Generated

### Report Organization
All reports are saved in the `reports/` folder with timestamped filenames:
- `stress-test-light-2024-01-15_14-30-25.html`
- `stress-test-medium-2024-01-15_15-45-10.html`
- `comprehensive-test-2024-01-15_16-20-30.html`

### Individual Test Reports
- Real-time response time charts
- Success rate by test type
- Performance metrics dashboard
- Error analysis

### Comprehensive Reports
- Comparison across all test configurations
- Performance trends
- Success rate comparisons
- Throughput analysis

### Report Management
```bash
# List all available reports
npm run reports

# Open the most recent report
npm run reports:open

# Clean up old reports (keep last 10)
npm run reports:cleanup

# Manual report management
node report-manager.js list
node report-manager.js open stress-test-light-2024-01-15_14-30-25.html
node report-manager.js cleanup 5
```

## 🔧 Customization

### Test Configuration (`test-config.json`)
```json
{
  "stressTestConfigs": {
    "custom": {
      "description": "Your custom test",
      "experiments": 100,
      "events": 100,
      "attributes": 50,
      "features": 100,
      "concurrentUsers": 10,
      "requestsPerUser": 10
    }
  }
}
```

### Performance Thresholds
```json
{
  "performanceThresholds": {
    "maxResponseTime": 5000,
    "minSuccessRate": 95,
    "maxConcurrentErrors": 10,
    "targetRequestsPerSecond": 50
  }
}
```

## 📋 Test Scenarios Explained

### 1. A/B Testing Stress
- **Purpose**: Test experiment assignment under load
- **Focus**: Response times for experiment API calls
- **Metrics**: Assignment accuracy, response consistency

### 2. Event Tracking Burst
- **Purpose**: Test high-frequency event logging
- **Focus**: Throughput and data integrity
- **Metrics**: Events per second, success rate

### 3. Feature Flag Performance
- **Purpose**: Test feature flag evaluation speed
- **Focus**: Response times for feature checks
- **Metrics**: Flag evaluation latency, consistency

### 4. Mixed Workload
- **Purpose**: Simulate realistic production usage
- **Focus**: Balanced API usage patterns
- **Metrics**: Overall system performance

## 🎯 Performance Benchmarks

### Expected Performance (Development)
- **Response Time**: < 100ms average
- **Success Rate**: > 99%
- **Throughput**: > 50 RPS
- **Concurrent Users**: 10+ without degradation

### Expected Performance (Production)
- **Response Time**: < 50ms average
- **Success Rate**: > 99.9%
- **Throughput**: > 100 RPS
- **Concurrent Users**: 50+ without degradation

## 🐛 Troubleshooting

### Common Issues

1. **Server not responding**
   - Ensure demo server is running (`npm start`)
   - Check server logs for errors

2. **High error rates**
   - Check Mida API connectivity
   - Verify project key is valid
   - Monitor server resources

3. **Slow response times**
   - Check network latency
   - Monitor server CPU/memory usage
   - Consider reducing concurrent users

### Debug Mode
```bash
# Enable detailed logging
DEBUG=true node stress-test.js
```

## 📝 Interpreting Results

### Good Performance Indicators
- ✅ Success rate > 95%
- ✅ Average response time < 200ms
- ✅ No memory leaks during extended tests
- ✅ Consistent performance across test runs

### Warning Signs
- ⚠️ Success rate 90-95%
- ⚠️ Response time 200-500ms
- ⚠️ Occasional timeouts

### Critical Issues
- ❌ Success rate < 90%
- ❌ Response time > 1000ms
- ❌ Frequent timeouts or errors
- ❌ Memory usage continuously increasing

## 🔄 Continuous Testing

### Automated Testing
```bash
# Run tests every hour
*/60 * * * * cd /path/to/project && npm run stress-test:medium

# Run comprehensive suite daily
0 2 * * * cd /path/to/project && node test-runner.js
```

### Integration with CI/CD
```yaml
# Example GitHub Actions workflow
- name: Run Stress Tests
  run: |
    npm start &
    sleep 5
    npm run stress-test:light
    npm run stress-test:medium
```

## 📞 Support

For issues with the stress testing suite:
1. Check server logs
2. Verify all dependencies are installed
3. Ensure demo server is running
4. Check network connectivity to Mida API

---

**Happy Testing! 🧪**
