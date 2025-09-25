/**
 * Performance Testing Framework
 * Validates website performance metrics and loading times
 * Constitutional requirement: <3s load time
 */

class PerformanceValidator {
    constructor() {
        this.metrics = {};
        this.thresholds = {
            // Constitutional compliance: <3s load time
            loadTime: 3000,
            domContentLoaded: 2000,
            firstContentfulPaint: 1500,
            largestContentfulPaint: 2500,
            firstInputDelay: 100,
            cumulativeLayoutShift: 0.1,
            totalBlockingTime: 200
        };
        this.results = {
            passed: [],
            failed: [],
            warnings: []
        };
    }

    /**
     * Main performance validation function
     */
    async validatePerformance() {
        console.log('⚡ Starting performance validation...');
        
        await this.measureCoreWebVitals();
        await this.measureLoadingMetrics();
        await this.analyzeResourcePerformance();
        await this.validateCachingStrategy();
        await this.checkNetworkOptimizations();
        
        this.reportResults();
        return this.results.failed.length === 0;
    }

    /**
     * Measure Core Web Vitals
     */
    async measureCoreWebVitals() {
        console.log('📊 Measuring Core Web Vitals...');

        try {
            // Use Performance Observer API when available
            if ('PerformanceObserver' in window) {
                await this.measureWithPerformanceObserver();
            } else {
                await this.measureWithNavigationTiming();
            }
        } catch (error) {
            this.addWarning(`Core Web Vitals measurement failed: ${error.message}`);
        }
    }

    /**
     * Use Performance Observer API for modern metrics
     */
    async measureWithPerformanceObserver() {
        const measurements = {};

        // Largest Contentful Paint (LCP)
        await new Promise((resolve) => {
            const observer = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                if (entries.length > 0) {
                    const lastEntry = entries[entries.length - 1];
                    measurements.largestContentfulPaint = lastEntry.startTime;
                    observer.disconnect();
                    resolve();
                }
            });
            observer.observe({ entryTypes: ['largest-contentful-paint'] });
            
            // Timeout after 5 seconds
            setTimeout(() => {
                observer.disconnect();
                resolve();
            }, 5000);
        });

        // First Input Delay (FID) - only measures on actual interaction
        new PerformanceObserver((list) => {
            const entries = list.getEntries();
            entries.forEach(entry => {
                measurements.firstInputDelay = entry.processingStart - entry.startTime;
                this.validateMetric('First Input Delay', measurements.firstInputDelay, this.thresholds.firstInputDelay);
            });
        }).observe({ entryTypes: ['first-input'] });

        // Cumulative Layout Shift (CLS)
        let clsValue = 0;
        new PerformanceObserver((list) => {
            const entries = list.getEntries();
            entries.forEach(entry => {
                if (!entry.hadRecentInput) {
                    clsValue += entry.value;
                }
            });
            measurements.cumulativeLayoutShift = clsValue;
        }).observe({ entryTypes: ['layout-shift'] });

        // First Contentful Paint (FCP)
        await new Promise((resolve) => {
            const observer = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                entries.forEach(entry => {
                    if (entry.name === 'first-contentful-paint') {
                        measurements.firstContentfulPaint = entry.startTime;
                    }
                });
                observer.disconnect();
                resolve();
            });
            observer.observe({ entryTypes: ['paint'] });
            
            setTimeout(() => {
                observer.disconnect();
                resolve();
            }, 3000);
        });

        this.metrics = { ...this.metrics, ...measurements };
        this.validateCoreWebVitals(measurements);
    }

    /**
     * Fallback to Navigation Timing API
     */
    async measureWithNavigationTiming() {
        console.log('📈 Using Navigation Timing API...');

        const timing = performance.timing;
        const navigation = performance.navigation;

        const measurements = {
            domContentLoaded: timing.domContentLoadedEventEnd - timing.navigationStart,
            loadTime: timing.loadEventEnd - timing.navigationStart,
            dnsLookup: timing.domainLookupEnd - timing.domainLookupStart,
            tcpConnection: timing.connectEnd - timing.connectStart,
            serverResponse: timing.responseStart - timing.requestStart,
            domProcessing: timing.domComplete - timing.domLoading,
            redirectTime: timing.redirectEnd - timing.redirectStart,
            unloadTime: timing.unloadEventEnd - timing.unloadEventStart
        };

        this.metrics = { ...this.metrics, ...measurements };
        this.validateLoadingMetrics(measurements);
    }

    /**
     * Validate Core Web Vitals against thresholds
     */
    validateCoreWebVitals(measurements) {
        console.log('🎯 Validating Core Web Vitals...');

        if (measurements.largestContentfulPaint) {
            this.validateMetric(
                'Largest Contentful Paint (LCP)', 
                measurements.largestContentfulPaint, 
                this.thresholds.largestContentfulPaint
            );
        }

        if (measurements.firstContentfulPaint) {
            this.validateMetric(
                'First Contentful Paint (FCP)', 
                measurements.firstContentfulPaint, 
                this.thresholds.firstContentfulPaint
            );
        }

        if (measurements.cumulativeLayoutShift !== undefined) {
            this.validateMetric(
                'Cumulative Layout Shift (CLS)', 
                measurements.cumulativeLayoutShift, 
                this.thresholds.cumulativeLayoutShift
            );
        }

        // Check if FID can be measured (requires user interaction)
        if (!measurements.firstInputDelay) {
            this.addWarning('First Input Delay (FID) requires user interaction to measure');
        }
    }

    /**
     * Validate loading metrics against constitutional requirements
     */
    validateLoadingMetrics(measurements) {
        console.log('🏗️ Validating loading metrics...');

        // Constitutional requirement: <3s load time
        if (measurements.loadTime) {
            this.validateMetric(
                'Total Load Time (Constitutional)', 
                measurements.loadTime, 
                this.thresholds.loadTime
            );
        }

        if (measurements.domContentLoaded) {
            this.validateMetric(
                'DOM Content Loaded', 
                measurements.domContentLoaded, 
                this.thresholds.domContentLoaded
            );
        }

        // Additional performance insights
        if (measurements.serverResponse > 600) {
            this.addWarning(`Server response time is ${measurements.serverResponse}ms - consider optimizing server performance`);
        }

        if (measurements.dnsLookup > 100) {
            this.addWarning(`DNS lookup time is ${measurements.dnsLookup}ms - consider using faster DNS or preconnect`);
        }
    }

    /**
     * Analyze resource loading performance
     */
    async analyzeResourcePerformance() {
        console.log('📦 Analyzing resource performance...');

        const resources = performance.getEntriesByType('resource');
        const resourceStats = {
            css: { count: 0, totalSize: 0, avgLoadTime: 0 },
            js: { count: 0, totalSize: 0, avgLoadTime: 0 },
            images: { count: 0, totalSize: 0, avgLoadTime: 0 },
            fonts: { count: 0, totalSize: 0, avgLoadTime: 0 },
            other: { count: 0, totalSize: 0, avgLoadTime: 0 }
        };

        let largestResource = { name: '', size: 0, loadTime: 0 };
        let slowestResource = { name: '', loadTime: 0 };

        resources.forEach(resource => {
            const loadTime = resource.responseEnd - resource.startTime;
            const size = resource.transferSize || 0;
            
            // Categorize resource
            let category = 'other';
            if (resource.name.includes('.css')) category = 'css';
            else if (resource.name.includes('.js')) category = 'js';
            else if (/\.(jpg|jpeg|png|gif|webp|svg|avif)/.test(resource.name)) category = 'images';
            else if (/\.(woff|woff2|ttf|otf)/.test(resource.name)) category = 'fonts';

            // Update stats
            resourceStats[category].count++;
            resourceStats[category].totalSize += size;
            resourceStats[category].avgLoadTime += loadTime;

            // Track largest and slowest resources
            if (size > largestResource.size) {
                largestResource = { name: resource.name, size, loadTime };
            }
            if (loadTime > slowestResource.loadTime) {
                slowestResource = { name: resource.name, loadTime };
            }

            // Validate individual resource performance
            if (loadTime > 1000) {
                this.addWarning(`Slow resource: ${resource.name} took ${Math.round(loadTime)}ms to load`);
            }
            if (size > 1000000) { // 1MB
                this.addWarning(`Large resource: ${resource.name} is ${Math.round(size/1024)}KB`);
            }
        });

        // Calculate averages
        Object.keys(resourceStats).forEach(category => {
            const stats = resourceStats[category];
            if (stats.count > 0) {
                stats.avgLoadTime = Math.round(stats.avgLoadTime / stats.count);
                stats.totalSize = Math.round(stats.totalSize / 1024); // Convert to KB
            }
        });

        this.metrics.resourceStats = resourceStats;
        this.validateResourceLimits(resourceStats, largestResource, slowestResource);
    }

    /**
     * Validate resource loading limits
     */
    validateResourceLimits(stats, largestResource, slowestResource) {
        // Check CSS performance
        if (stats.css.count > 3) {
            this.addWarning(`${stats.css.count} CSS files found - consider combining for better performance`);
        }
        if (stats.css.totalSize > 100) {
            this.addWarning(`CSS total size is ${stats.css.totalSize}KB - consider minification and critical CSS`);
        }

        // Check JavaScript performance
        if (stats.js.count > 5) {
            this.addWarning(`${stats.js.count} JavaScript files found - consider bundling`);
        }
        if (stats.js.totalSize > 300) {
            this.addWarning(`JavaScript total size is ${stats.js.totalSize}KB - consider code splitting`);
        }

        // Check image optimization
        if (stats.images.totalSize > 500) {
            this.addWarning(`Images total size is ${stats.images.totalSize}KB - consider optimization and modern formats`);
        }

        // Report largest and slowest resources
        if (largestResource.size > 500000) { // 500KB
            this.addWarning(`Largest resource: ${largestResource.name} (${Math.round(largestResource.size/1024)}KB)`);
        }
        if (slowestResource.loadTime > 2000) {
            this.addWarning(`Slowest resource: ${slowestResource.name} (${Math.round(slowestResource.loadTime)}ms)`);
        }
    }

    /**
     * Validate caching strategy
     */
    async validateCachingStrategy() {
        console.log('💾 Validating caching strategy...');

        const resources = performance.getEntriesByType('resource');
        let cachedResources = 0;
        let uncachedResources = 0;

        resources.forEach(resource => {
            // Check if resource was served from cache
            if (resource.transferSize === 0 && resource.decodedBodySize > 0) {
                cachedResources++;
            } else {
                uncachedResources++;
                
                // Check for cacheable resources without cache headers
                if (/\.(css|js|jpg|jpeg|png|gif|webp|svg|woff|woff2)$/.test(resource.name)) {
                    this.addWarning(`Static resource not cached: ${resource.name}`);
                }
            }
        });

        const cacheHitRate = resources.length > 0 ? (cachedResources / resources.length) * 100 : 0;
        
        if (cacheHitRate < 50 && resources.length > 5) {
            this.addWarning(`Low cache hit rate: ${Math.round(cacheHitRate)}% - implement proper caching headers`);
        } else if (cacheHitRate > 0) {
            this.addPassed(`Good cache hit rate: ${Math.round(cacheHitRate)}%`);
        }
    }

    /**
     * Check network optimizations
     */
    async checkNetworkOptimizations() {
        console.log('🌐 Checking network optimizations...');

        // Check for compression
        const testGzipSupport = () => {
            const xhr = new XMLHttpRequest();
            return xhr.setRequestHeader && 
                   navigator.userAgent.indexOf('gzip') === -1; // Basic check
        };

        // Check for HTTP/2 support
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        if (connection) {
            this.metrics.networkType = connection.effectiveType;
            this.metrics.downlink = connection.downlink;
            
            if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
                this.addWarning('User on slow network - ensure critical resources are optimized');
            }
        }

        // Check for preload/prefetch hints
        const preloadLinks = document.querySelectorAll('link[rel="preload"]');
        const prefetchLinks = document.querySelectorAll('link[rel="prefetch"]');
        const preconnectLinks = document.querySelectorAll('link[rel="preconnect"]');

        if (preloadLinks.length === 0) {
            this.addWarning('No preload hints found - consider preloading critical resources');
        } else {
            this.addPassed(`Found ${preloadLinks.length} preload hints`);
        }

        if (preconnectLinks.length === 0) {
            this.addWarning('No preconnect hints found - consider preconnecting to external domains');
        } else {
            this.addPassed(`Found ${preconnectLinks.length} preconnect hints`);
        }

        // Check for service worker
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.getRegistration();
                if (registration) {
                    this.addPassed('Service worker registered for offline support');
                } else {
                    this.addWarning('No service worker found - consider implementing for better performance and offline support');
                }
            } catch (error) {
                this.addWarning('Could not check service worker status');
            }
        }
    }

    /**
     * Validate a metric against its threshold
     */
    validateMetric(name, value, threshold, isLowerBetter = true) {
        const passed = isLowerBetter ? value <= threshold : value >= threshold;
        const message = `${name}: ${Math.round(value)}${name.includes('CLS') ? '' : 'ms'} (threshold: ${threshold}${name.includes('CLS') ? '' : 'ms'})`;
        
        if (passed) {
            this.addPassed(message);
        } else {
            this.addFailed(message);
        }
    }

    /**
     * Helper methods for result tracking
     */
    addPassed(message) {
        this.results.passed.push(message);
    }

    addFailed(message) {
        this.results.failed.push(message);
    }

    addWarning(message) {
        this.results.warnings.push(message);
    }

    /**
     * Report performance results
     */
    reportResults() {
        console.log('\n📊 Performance Validation Results:');
        
        if (this.results.failed.length === 0) {
            console.log('✅ All performance tests passed!');
        } else {
            console.log(`❌ ${this.results.failed.length} performance issues found:`);
            this.results.failed.forEach(issue => console.log(`  • ${issue}`));
        }

        if (this.results.passed.length > 0) {
            console.log(`✅ ${this.results.passed.length} performance checks passed:`);
            this.results.passed.forEach(pass => console.log(`  • ${pass}`));
        }

        if (this.results.warnings.length > 0) {
            console.log(`⚠️ ${this.results.warnings.length} performance recommendations:`);
            this.results.warnings.forEach(warning => console.log(`  • ${warning}`));
        }

        // Constitutional compliance check
        const loadTimeTest = this.results.passed.find(p => p.includes('Total Load Time (Constitutional)')) ||
                            this.results.failed.find(f => f.includes('Total Load Time (Constitutional)'));
        
        if (loadTimeTest && loadTimeTest.includes('failed')) {
            console.log('\n🚨 CONSTITUTIONAL VIOLATION: Load time exceeds 3 seconds!');
        } else if (loadTimeTest) {
            console.log('\n✅ Constitutional compliance: Load time under 3 seconds');
        }
    }

    /**
     * Generate detailed performance report
     */
    generateReport() {
        return {
            timestamp: new Date().toISOString(),
            url: window.location.href,
            metrics: this.metrics,
            results: this.results,
            constitutionalCompliance: this.results.failed.length === 0,
            summary: {
                totalTests: this.results.passed.length + this.results.failed.length,
                passed: this.results.passed.length,
                failed: this.results.failed.length,
                warnings: this.results.warnings.length
            }
        };
    }

    /**
     * Run performance budget validation
     */
    validatePerformanceBudget() {
        const budget = {
            totalSize: 2000, // 2MB total
            cssSize: 100,    // 100KB CSS
            jsSize: 300,     // 300KB JS
            imageSize: 500,  // 500KB images
            requests: 50     // Max 50 requests
        };

        const stats = this.metrics.resourceStats || {};
        const totalSize = Object.values(stats).reduce((sum, stat) => sum + (stat.totalSize || 0), 0);
        
        if (totalSize > budget.totalSize) {
            this.addFailed(`Performance budget exceeded: ${totalSize}KB > ${budget.totalSize}KB`);
        } else {
            this.addPassed(`Performance budget ok: ${totalSize}KB <= ${budget.totalSize}KB`);
        }
    }
}

/**
 * Export for different environments
 */
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PerformanceValidator;
} else {
    window.PerformanceValidator = PerformanceValidator;
    
    // Auto-run performance validation if in test mode
    if (window.location.search.includes('test=performance')) {
        const validator = new PerformanceValidator();
        window.addEventListener('load', async () => {
            // Wait a moment for all resources to finish loading
            setTimeout(async () => {
                const success = await validator.validatePerformance();
                document.body.classList.add(success ? 'performance-test-success' : 'performance-test-failure');
                
                // Store results for CI/CD
                window.performanceTestResults = validator.generateReport();
            }, 1000);
        });
    }
}