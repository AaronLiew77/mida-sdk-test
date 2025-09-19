const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

class ReportManager {
    constructor() {
        this.reportsDir = path.join(__dirname, 'reports');
    }

    // List all available reports
    listReports() {
        if (!fs.existsSync(this.reportsDir)) {
            console.log('📁 No reports directory found. Run some stress tests first!');
            return [];
        }

        const files = fs.readdirSync(this.reportsDir)
            .filter(file => file.endsWith('.html'))
            .map(file => {
                const filePath = path.join(this.reportsDir, file);
                const stats = fs.statSync(filePath);
                return {
                    name: file,
                    path: filePath,
                    size: stats.size,
                    created: stats.birthtime,
                    modified: stats.mtime
                };
            })
            .sort((a, b) => b.modified - a.modified); // Sort by most recent first

        console.log('📊 Available Stress Test Reports:');
        console.log('═'.repeat(80));
        
        if (files.length === 0) {
            console.log('   No reports found. Run some stress tests first!');
            return [];
        }

        files.forEach((file, index) => {
            const sizeKB = (file.size / 1024).toFixed(1);
            const created = file.created.toLocaleString();
            console.log(`   ${index + 1}. ${file.name}`);
            console.log(`      📅 Created: ${created}`);
            console.log(`      📏 Size: ${sizeKB} KB`);
            console.log(`      🔗 Path: ${file.path}`);
            console.log('');
        });

        return files;
    }

    // Open a specific report in browser
    openReport(reportName) {
        const reportPath = path.join(this.reportsDir, reportName);
        
        if (!fs.existsSync(reportPath)) {
            console.log(`❌ Report not found: ${reportName}`);
            return false;
        }

        const fullPath = `file://${reportPath}`;
        console.log(`🌐 Opening report: ${fullPath}`);
        
        // Open in default browser
        const command = process.platform === 'win32' ? 'start' : 
                      process.platform === 'darwin' ? 'open' : 'xdg-open';
        
        exec(`${command} "${fullPath}"`, (error) => {
            if (error) {
                console.log(`❌ Failed to open report: ${error.message}`);
                console.log(`   You can manually open: ${fullPath}`);
            } else {
                console.log('✅ Report opened in browser');
            }
        });

        return true;
    }

    // Open the most recent report
    openLatest() {
        const reports = this.listReports();
        if (reports.length === 0) return false;
        
        const latest = reports[0];
        console.log(`\n🚀 Opening latest report: ${latest.name}`);
        return this.openReport(latest.name);
    }

    // Clean up old reports (keep last N reports)
    cleanup(keepCount = 10) {
        const reports = this.listReports();
        
        if (reports.length <= keepCount) {
            console.log(`📁 No cleanup needed. You have ${reports.length} reports (keeping ${keepCount})`);
            return;
        }

        const toDelete = reports.slice(keepCount);
        console.log(`🧹 Cleaning up ${toDelete.length} old reports...`);

        toDelete.forEach(file => {
            try {
                fs.unlinkSync(file.path);
                console.log(`   ✅ Deleted: ${file.name}`);
            } catch (error) {
                console.log(`   ❌ Failed to delete ${file.name}: ${error.message}`);
            }
        });

        console.log(`✅ Cleanup complete. Kept ${keepCount} most recent reports.`);
    }

    // Show report statistics
    showStats() {
        const reports = this.listReports();
        
        if (reports.length === 0) {
            console.log('📊 No reports available for statistics');
            return;
        }

        const totalSize = reports.reduce((sum, file) => sum + file.size, 0);
        const avgSize = totalSize / reports.length;
        const oldest = reports[reports.length - 1];
        const newest = reports[0];

        console.log('\n📈 Report Statistics:');
        console.log('═'.repeat(40));
        console.log(`   Total Reports: ${reports.length}`);
        console.log(`   Total Size: ${(totalSize / 1024).toFixed(1)} KB`);
        console.log(`   Average Size: ${(avgSize / 1024).toFixed(1)} KB`);
        console.log(`   Oldest: ${oldest.name} (${oldest.created.toLocaleDateString()})`);
        console.log(`   Newest: ${newest.name} (${newest.created.toLocaleDateString()})`);
    }

    // Interactive report selector
    async selectReport() {
        const reports = this.listReports();
        
        if (reports.length === 0) {
            console.log('❌ No reports available');
            return null;
        }

        console.log('\n🔍 Select a report to open:');
        console.log('   Enter number (1-' + reports.length + ') or press Enter for latest:');
        
        // In a real interactive environment, you'd use readline
        // For now, we'll just return the latest
        return reports[0];
    }
}

// CLI interface
if (require.main === module) {
    const manager = new ReportManager();
    const command = process.argv[2];
    const arg = process.argv[3];

    switch (command) {
        case 'list':
        case 'ls':
            manager.listReports();
            break;
            
        case 'open':
            if (arg) {
                manager.openReport(arg);
            } else {
                manager.openLatest();
            }
            break;
            
        case 'latest':
            manager.openLatest();
            break;
            
        case 'cleanup':
            manager.cleanup(parseInt(arg) || 10);
            break;
            
        case 'stats':
            manager.showStats();
            break;
            
        default:
            console.log('📊 Mida SDK Report Manager');
            console.log('═'.repeat(30));
            console.log('Commands:');
            console.log('  list, ls          - List all available reports');
            console.log('  open <filename>   - Open specific report');
            console.log('  latest            - Open most recent report');
            console.log('  cleanup [count]   - Delete old reports (keep N most recent)');
            console.log('  stats             - Show report statistics');
            console.log('');
            console.log('Examples:');
            console.log('  node report-manager.js list');
            console.log('  node report-manager.js open stress-test-light-2024-01-15_14-30-25.html');
            console.log('  node report-manager.js latest');
            console.log('  node report-manager.js cleanup 5');
            break;
    }
}

module.exports = ReportManager;
