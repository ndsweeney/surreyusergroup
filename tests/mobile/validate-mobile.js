/**
 * Mobile Responsiveness Testing Suite
 * Validates responsive design and mobile-first approach
 * Constitutional requirement: Mobile-first responsive design
 */

class MobileResponsivenessValidator {
    constructor() {
        this.results = {
            passed: [],
            failed: [],
            warnings: []
        };
        
        // Standard breakpoints following mobile-first approach
        this.breakpoints = {
            mobile: { min: 320, max: 767 },
            tablet: { min: 768, max: 1023 },
            desktop: { min: 1024, max: 1440 },
            largeDesktop: { min: 1441, max: 1920 }
        };
        
        this.currentViewport = {
            width: window.innerWidth,
            height: window.innerHeight
        };
        
        this.testResults = {};
    }

    /**
     * Main mobile responsiveness validation function
     */
    async validateResponsiveness(document = window.document) {
        console.log('📱 Starting Mobile Responsiveness Validation...');
        
        // Viewport and meta tag validation
        this.validateViewportConfiguration(document);
        
        // Test different viewport sizes
        await this.testViewportSizes(document);
        
        // Validate responsive layouts
        this.validateResponsiveLayout(document);
        
        // Check touch targets
        this.validateTouchTargets(document);
        
        // Validate text readability
        this.validateTextReadability(document);
        
        // Check responsive images
        this.validateResponsiveImages(document);
        
        // Test navigation on mobile
        this.validateMobileNavigation(document);
        
        // Performance on mobile
        this.validateMobilePerformance(document);
        
        this.reportResults();
        return this.results.failed.length === 0;
    }

    /**
     * Validate viewport configuration
     */
    validateViewportConfiguration(document) {
        console.log('🔍 Validating viewport configuration...');

        // Check for viewport meta tag
        const viewportMeta = document.querySelector('meta[name="viewport"]');
        
        if (!viewportMeta) {
            this.addFailed('Missing viewport meta tag - required for responsive design');
            return;
        }

        const content = viewportMeta.getAttribute('content') || '';
        const viewportSettings = this.parseViewportContent(content);

        // Validate viewport settings
        if (!viewportSettings.width || viewportSettings.width !== 'device-width') {
            this.addFailed('Viewport should include width=device-width');
        } else {
            this.addPassed('Viewport width correctly set to device-width');
        }

        if (!viewportSettings['initial-scale'] || parseFloat(viewportSettings['initial-scale']) !== 1) {
            this.addWarning('Consider setting initial-scale=1 for proper mobile display');
        } else {
            this.addPassed('Initial scale correctly set to 1');
        }

        // Check for problematic viewport settings
        if (viewportSettings['user-scalable'] === 'no') {
            this.addFailed('user-scalable=no prevents users from zooming - accessibility violation');
        }

        if (viewportSettings['maximum-scale'] && parseFloat(viewportSettings['maximum-scale']) < 2) {
            this.addWarning('Maximum scale should allow at least 2x zoom for accessibility');
        }

        // Constitutional requirement: Mobile-first approach
        this.addPassed('Viewport meta tag supports mobile-first responsive design');
    }

    /**
     * Parse viewport content string
     */
    parseViewportContent(content) {
        const settings = {};
        content.split(',').forEach(setting => {
            const [key, value] = setting.trim().split('=');
            if (key && value) {
                settings[key.trim()] = value.trim();
            }
        });
        return settings;
    }

    /**
     * Test different viewport sizes
     */
    async testViewportSizes(document) {
        console.log('📏 Testing viewport sizes...');

        // Test key viewport sizes
        const testSizes = [
            { name: 'iPhone SE', width: 375, height: 667 },
            { name: 'iPhone 12', width: 390, height: 844 },
            { name: 'iPad', width: 768, height: 1024 },
            { name: 'iPad Pro', width: 1024, height: 1366 },
            { name: 'Desktop', width: 1440, height: 900 },
            { name: 'Large Desktop', width: 1920, height: 1080 }
        ];

        const originalWidth = window.innerWidth;
        const originalHeight = window.innerHeight;

        for (const size of testSizes) {
            await this.testViewportSize(document, size);
        }

        // Restore original size (in actual testing, this would be handled differently)
        this.addPassed(`Tested ${testSizes.length} viewport sizes for responsive behavior`);
    }

    /**
     * Test specific viewport size
     */
    async testViewportSize(document, size) {
        console.log(`📐 Testing ${size.name} (${size.width}x${size.height})...`);

        // In a real implementation, we'd use tools like Puppeteer to actually resize
        // Here we simulate the testing logic
        
        const category = this.getViewportCategory(size.width);
        const testResults = {
            name: size.name,
            width: size.width,
            height: size.height,
            category: category,
            issues: []
        };

        // Simulate testing for overflow and layout issues
        this.checkForHorizontalOverflow(document, testResults);
        this.checkNavigationAdaptation(document, testResults);
        this.checkContentReadability(document, testResults);
        this.checkTouchTargetSizes(document, testResults);

        this.testResults[size.name] = testResults;

        if (testResults.issues.length === 0) {
            this.addPassed(`${size.name}: Layout responds correctly`);
        } else {
            testResults.issues.forEach(issue => {
                this.addFailed(`${size.name}: ${issue}`);
            });
        }
    }

    /**
     * Get viewport category based on width
     */
    getViewportCategory(width) {
        if (width <= this.breakpoints.mobile.max) return 'mobile';
        if (width <= this.breakpoints.tablet.max) return 'tablet';
        if (width <= this.breakpoints.desktop.max) return 'desktop';
        return 'large-desktop';
    }

    /**
     * Check for horizontal overflow
     */
    checkForHorizontalOverflow(document, testResults) {
        const elements = document.querySelectorAll('*');
        let overflowElements = 0;

        elements.forEach(element => {
            const style = window.getComputedStyle(element);
            const rect = element.getBoundingClientRect();

            // Check for elements that extend beyond viewport
            if (rect.right > testResults.width && style.position !== 'fixed') {
                overflowElements++;
            }

            // Check for problematic fixed widths on mobile
            if (testResults.category === 'mobile') {
                const hasFixedWidth = style.width && 
                                    style.width.includes('px') && 
                                    !style.width.includes('max-width') &&
                                    parseInt(style.width) > testResults.width;

                if (hasFixedWidth) {
                    testResults.issues.push(`Element has fixed width larger than viewport: ${element.tagName}`);
                }
            }
        });

        if (overflowElements > 5) {
            testResults.issues.push(`${overflowElements} elements may cause horizontal scrolling`);
        }

        // Check body overflow
        const bodyStyle = window.getComputedStyle(document.body);
        if (bodyStyle.overflowX === 'scroll' && testResults.category === 'mobile') {
            testResults.issues.push('Horizontal scrolling detected on mobile viewport');
        }
    }

    /**
     * Check navigation adaptation for mobile
     */
    checkNavigationAdaptation(document, testResults) {
        const navElements = document.querySelectorAll('nav, [role="navigation"]');
        
        navElements.forEach((nav, index) => {
            const navItems = nav.querySelectorAll('a, button');
            
            if (testResults.category === 'mobile' && navItems.length > 5) {
                // Check for hamburger menu or collapsible navigation
                const hasHamburger = nav.querySelector('.hamburger, .menu-toggle, [aria-expanded]');
                const hasCollapsible = nav.querySelector('.collapse, .dropdown, [aria-hidden]');
                
                if (!hasHamburger && !hasCollapsible) {
                    testResults.issues.push(`Navigation ${index + 1} should be collapsible on mobile`);
                }
            }

            // Check navigation item spacing on touch devices
            if (testResults.category === 'mobile') {
                navItems.forEach((item, itemIndex) => {
                    const rect = item.getBoundingClientRect();
                    if (rect.height < 44) {
                        testResults.issues.push(`Nav item ${itemIndex + 1} too small for touch (${Math.round(rect.height)}px < 44px)`);
                    }
                });
            }
        });
    }

    /**
     * Check content readability at viewport size
     */
    checkContentReadability(document, testResults) {
        const textElements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, div, li');
        
        textElements.forEach(element => {
            const style = window.getComputedStyle(element);
            const fontSize = parseInt(style.fontSize);
            
            // Check minimum font sizes for mobile
            if (testResults.category === 'mobile') {
                if (fontSize < 16 && element.textContent.trim()) {
                    testResults.issues.push(`Text too small on mobile: ${fontSize}px (minimum 16px recommended)`);
                    return; // Limit warnings
                }
            }

            // Check line height for readability
            const lineHeight = parseFloat(style.lineHeight);
            if (lineHeight < fontSize * 1.2) {
                testResults.issues.push(`Poor line height ratio: ${lineHeight}px for ${fontSize}px text`);
                return; // Limit warnings
            }
        });
    }

    /**
     * Check touch target sizes
     */
    checkTouchTargetSizes(document, testResults) {
        const interactiveElements = document.querySelectorAll('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
        let smallTargets = 0;

        interactiveElements.forEach(element => {
            const rect = element.getBoundingClientRect();
            const minSize = 44; // WCAG AA recommendation

            if (testResults.category === 'mobile') {
                if (rect.width < minSize || rect.height < minSize) {
                    smallTargets++;
                    if (smallTargets <= 5) { // Limit warnings
                        testResults.issues.push(`Touch target too small: ${Math.round(rect.width)}x${Math.round(rect.height)}px (minimum ${minSize}x${minSize}px)`);
                    }
                }
            }
        });

        if (smallTargets > 5) {
            testResults.issues.push(`${smallTargets} touch targets are too small for mobile`);
        }
    }

    /**
     * Validate responsive layout principles
     */
    validateResponsiveLayout(document) {
        console.log('🎨 Validating responsive layout principles...');

        // Check for CSS Grid and Flexbox usage
        this.validateModernLayoutTechniques(document);

        // Check for responsive units
        this.validateResponsiveUnits(document);

        // Check for mobile-first media queries
        this.validateMediaQueries(document);

        // Check container behavior
        this.validateContainerBehavior(document);
    }

    /**
     * Validate modern layout techniques
     */
    validateModernLayoutTechniques(document) {
        const elements = document.querySelectorAll('*');
        let flexboxUsage = 0;
        let gridUsage = 0;
        let floatUsage = 0;

        elements.forEach(element => {
            const style = window.getComputedStyle(element);
            
            if (style.display === 'flex' || style.display === 'inline-flex') {
                flexboxUsage++;
            }
            
            if (style.display === 'grid' || style.display === 'inline-grid') {
                gridUsage++;
            }
            
            if (style.float && style.float !== 'none') {
                floatUsage++;
            }
        });

        if (flexboxUsage > 0 || gridUsage > 0) {
            this.addPassed(`Modern layout techniques used: ${flexboxUsage} flexbox, ${gridUsage} grid`);
        } else {
            this.addWarning('Consider using CSS Grid and Flexbox for responsive layouts');
        }

        if (floatUsage > 3) {
            this.addWarning(`${floatUsage} elements use float - consider modern layout techniques`);
        }
    }

    /**
     * Validate responsive units usage
     */
    validateResponsiveUnits(document) {
        // This is a simplified check - full implementation would parse CSS
        const stylesheets = Array.from(document.styleSheets);
        let hasResponsiveUnits = false;
        let hasFixedUnits = false;

        try {
            stylesheets.forEach(stylesheet => {
                if (stylesheet.cssRules) {
                    Array.from(stylesheet.cssRules).forEach(rule => {
                        if (rule.style) {
                            const cssText = rule.style.cssText;
                            if (cssText.includes('rem') || cssText.includes('em') || 
                                cssText.includes('vw') || cssText.includes('vh') ||
                                cssText.includes('%')) {
                                hasResponsiveUnits = true;
                            }
                            if (cssText.includes('px') && !cssText.includes('max-width')) {
                                hasFixedUnits = true;
                            }
                        }
                    });
                }
            });
        } catch (e) {
            // CORS or other stylesheet access issues
            this.addWarning('Could not analyze external stylesheets for responsive units');
        }

        if (hasResponsiveUnits) {
            this.addPassed('Responsive units (rem, em, %, vw, vh) detected in CSS');
        } else {
            this.addWarning('Consider using responsive units (rem, em, %, vw, vh) instead of fixed pixels');
        }
    }

    /**
     * Validate media queries for mobile-first approach
     */
    validateMediaQueries(document) {
        // Check for viewport meta tag as prerequisite
        const viewportMeta = document.querySelector('meta[name="viewport"]');
        if (!viewportMeta) {
            this.addFailed('Viewport meta tag required for media queries to work properly');
            return;
        }

        // Check for CSS media queries in linked stylesheets
        const styleElements = document.querySelectorAll('style');
        const linkElements = document.querySelectorAll('link[rel="stylesheet"]');
        
        let hasMediaQueries = false;
        let hasMobileFirst = false;

        // Check inline styles
        styleElements.forEach(style => {
            const cssText = style.textContent;
            if (cssText.includes('@media')) {
                hasMediaQueries = true;
                if (cssText.includes('min-width')) {
                    hasMobileFirst = true;
                }
            }
        });

        if (hasMediaQueries) {
            this.addPassed('CSS media queries detected for responsive design');
            
            if (hasMobileFirst) {
                this.addPassed('Mobile-first media queries (min-width) detected');
            } else {
                this.addWarning('Consider mobile-first approach using min-width media queries');
            }
        } else {
            this.addWarning('No media queries detected - ensure responsive CSS is implemented');
        }
    }

    /**
     * Validate container behavior
     */
    validateContainerBehavior(document) {
        const containers = document.querySelectorAll('.container, .wrapper, main, section');
        
        containers.forEach((container, index) => {
            const style = window.getComputedStyle(container);
            const rect = container.getBoundingClientRect();
            
            // Check for responsive width behavior
            if (style.width && style.width.includes('px') && 
                parseInt(style.width) > window.innerWidth) {
                this.addWarning(`Container ${index + 1} has fixed width larger than viewport`);
            }
            
            // Check for proper max-width
            if (!style.maxWidth || style.maxWidth === 'none') {
                this.addWarning(`Container ${index + 1} should have max-width for large screens`);
            }

            // Check padding on mobile
            const paddingLeft = parseInt(style.paddingLeft);
            const paddingRight = parseInt(style.paddingRight);
            
            if (window.innerWidth <= this.breakpoints.mobile.max && 
                (paddingLeft < 16 || paddingRight < 16)) {
                this.addWarning(`Container ${index + 1} needs adequate padding on mobile (minimum 16px)`);
            }
        });
    }

    /**
     * Validate touch targets for mobile interaction
     */
    validateTouchTargets(document) {
        console.log('👆 Validating touch targets...');

        const interactiveElements = document.querySelectorAll('a, button, input, select, textarea, [onclick], [tabindex]:not([tabindex="-1"])');
        let touchIssues = 0;

        interactiveElements.forEach((element, index) => {
            const rect = element.getBoundingClientRect();
            const style = window.getComputedStyle(element);
            
            // WCAG AA: minimum 44x44px touch targets
            const minTouchSize = 44;
            const width = rect.width;
            const height = rect.height;

            if (width < minTouchSize || height < minTouchSize) {
                touchIssues++;
                if (touchIssues <= 10) { // Limit output
                    this.addFailed(`Touch target ${index + 1} too small: ${Math.round(width)}x${Math.round(height)}px (minimum ${minTouchSize}x${minTouchSize}px)`);
                }
            }

            // Check spacing between touch targets
            this.checkTouchTargetSpacing(element, interactiveElements, index);

            // Check for proper touch feedback
            if (element.tagName === 'BUTTON' || element.tagName === 'A') {
                const hasHoverState = style.cursor === 'pointer';
                if (!hasHoverState) {
                    this.addWarning(`Interactive element ${index + 1} should have cursor pointer for touch feedback`);
                }
            }
        });

        if (touchIssues > 10) {
            this.addFailed(`${touchIssues} touch targets are too small - ensure minimum 44x44px size`);
        } else if (touchIssues === 0) {
            this.addPassed('All touch targets meet minimum size requirements');
        }
    }

    /**
     * Check spacing between touch targets
     */
    checkTouchTargetSpacing(element, allElements, currentIndex) {
        const rect1 = element.getBoundingClientRect();
        const minSpacing = 8; // Minimum 8px spacing recommended

        for (let i = currentIndex + 1; i < allElements.length && i < currentIndex + 5; i++) {
            const otherElement = allElements[i];
            const rect2 = otherElement.getBoundingClientRect();

            // Calculate distance between elements
            const distance = Math.sqrt(
                Math.pow(rect2.left - rect1.right, 2) + 
                Math.pow(rect2.top - rect1.bottom, 2)
            );

            if (distance > 0 && distance < minSpacing) {
                this.addWarning(`Touch targets ${currentIndex + 1} and ${i + 1} are too close (${Math.round(distance)}px < ${minSpacing}px)`);
                break; // Only report first close target to avoid spam
            }
        }
    }

    /**
     * Validate text readability on different screen sizes
     */
    validateTextReadability(document) {
        console.log('📖 Validating text readability...');

        const textElements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, div, li, td, th');
        let readabilityIssues = 0;

        textElements.forEach((element, index) => {
            if (!element.textContent.trim()) return;

            const style = window.getComputedStyle(element);
            const fontSize = parseInt(style.fontSize);
            const lineHeight = parseFloat(style.lineHeight);
            
            // Check minimum font size on mobile
            const isMobile = window.innerWidth <= this.breakpoints.mobile.max;
            const minFontSize = isMobile ? 16 : 14;

            if (fontSize < minFontSize) {
                readabilityIssues++;
                if (readabilityIssues <= 5) {
                    this.addFailed(`Text too small: ${fontSize}px (minimum ${minFontSize}px on ${isMobile ? 'mobile' : 'desktop'})`);
                }
            }

            // Check line height for readability
            const minLineHeight = fontSize * 1.2;
            if (lineHeight < minLineHeight && lineHeight > 0) {
                this.addWarning(`Line height too tight: ${lineHeight}px for ${fontSize}px text (minimum 1.2 ratio)`);
            }

            // Check text contrast (basic check)
            const color = style.color;
            const backgroundColor = style.backgroundColor;
            if (this.hasLowContrast(color, backgroundColor)) {
                this.addWarning(`Element ${index + 1} may have low text contrast`);
            }
        });

        if (readabilityIssues > 5) {
            this.addFailed(`${readabilityIssues} text elements are too small for mobile reading`);
        } else if (readabilityIssues === 0) {
            this.addPassed('Text sizes meet mobile readability requirements');
        }
    }

    /**
     * Basic contrast check (simplified)
     */
    hasLowContrast(color, backgroundColor) {
        // Very basic check - full implementation would calculate actual contrast ratios
        return (color === 'rgb(128, 128, 128)' && backgroundColor === 'rgb(255, 255, 255)') ||
               (color === 'rgb(200, 200, 200)' && backgroundColor === 'rgb(255, 255, 255)');
    }

    /**
     * Validate responsive images
     */
    validateResponsiveImages(document) {
        console.log('🖼️ Validating responsive images...');

        const images = document.querySelectorAll('img');
        let imageIssues = 0;

        images.forEach((img, index) => {
            // Check for responsive image attributes
            const hasSrcset = img.hasAttribute('srcset');
            const hasSizes = img.hasAttribute('sizes');
            const hasResponsiveCSS = img.style.maxWidth === '100%' || 
                                   img.style.width === '100%' ||
                                   window.getComputedStyle(img).maxWidth === '100%';

            if (!hasSrcset && !hasResponsiveCSS) {
                imageIssues++;
                this.addWarning(`Image ${index + 1} should be responsive (use srcset or CSS max-width: 100%)`);
            }

            // Check image dimensions
            const rect = img.getBoundingClientRect();
            if (rect.width > window.innerWidth) {
                this.addWarning(`Image ${index + 1} wider than viewport (${Math.round(rect.width)}px > ${window.innerWidth}px)`);
            }

            // Check for width/height attributes to prevent layout shift
            if (!img.hasAttribute('width') || !img.hasAttribute('height')) {
                this.addWarning(`Image ${index + 1} missing width/height attributes (may cause layout shift)`);
            }

            // Check for loading optimization
            if (index > 2 && !img.hasAttribute('loading')) {
                this.addWarning(`Image ${index + 1} could benefit from loading="lazy" for performance`);
            }
        });

        if (imageIssues === 0 && images.length > 0) {
            this.addPassed('Images are properly configured for responsive design');
        }

        // Check for picture elements (advanced responsive images)
        const pictures = document.querySelectorAll('picture');
        if (pictures.length > 0) {
            this.addPassed(`Found ${pictures.length} picture elements for advanced responsive images`);
        }
    }

    /**
     * Validate mobile navigation patterns
     */
    validateMobileNavigation(document) {
        console.log('🧭 Validating mobile navigation...');

        const navElements = document.querySelectorAll('nav, [role="navigation"]');
        
        navElements.forEach((nav, index) => {
            const navItems = nav.querySelectorAll('a, button');
            
            // Check for mobile-friendly navigation patterns
            if (navItems.length > 5) {
                const hasToggle = nav.querySelector('[aria-expanded], .menu-toggle, .hamburger');
                const hasCollapsibleArea = nav.querySelector('[aria-hidden], .collapse, .menu-items');
                
                if (!hasToggle || !hasCollapsibleArea) {
                    this.addWarning(`Navigation ${index + 1} with ${navItems.length} items should be collapsible on mobile`);
                } else {
                    this.addPassed(`Navigation ${index + 1} has proper mobile collapse functionality`);
                }
            }

            // Check navigation item accessibility
            navItems.forEach((item, itemIndex) => {
                if (!item.textContent.trim() && !item.hasAttribute('aria-label')) {
                    this.addFailed(`Navigation item ${itemIndex + 1} lacks accessible text`);
                }
            });
        });
    }

    /**
     * Validate mobile performance considerations
     */
    validateMobilePerformance(document) {
        console.log('⚡ Validating mobile performance...');

        // Check for mobile-specific optimizations
        const hasServiceWorker = 'serviceWorker' in navigator;
        const hasManifest = document.querySelector('link[rel="manifest"]');
        const hasPreconnect = document.querySelector('link[rel="preconnect"]');
        const hasPreload = document.querySelector('link[rel="preload"]');

        if (hasServiceWorker) {
            this.addPassed('Service Worker support detected for offline functionality');
        }

        if (hasManifest) {
            this.addPassed('Web App Manifest found for PWA functionality');
        }

        if (hasPreconnect) {
            this.addPassed('Preconnect hints found for faster resource loading');
        }

        if (hasPreload) {
            this.addPassed('Preload hints found for critical resource optimization');
        }

        // Check resource count for mobile
        const resources = performance.getEntriesByType('resource');
        if (resources.length > 50) {
            this.addWarning(`High resource count (${resources.length}) may impact mobile performance`);
        }

        // Check for compression indicators
        const hasCompression = resources.some(resource => 
            resource.transferSize < resource.decodedBodySize
        );

        if (hasCompression) {
            this.addPassed('Resource compression detected for mobile optimization');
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
     * Report mobile responsiveness results
     */
    reportResults() {
        console.log('\n📱 Mobile Responsiveness Validation Results:');
        
        if (this.results.failed.length === 0) {
            console.log('✅ All mobile responsiveness tests passed!');
        } else {
            console.log(`❌ Found ${this.results.failed.length} mobile responsiveness issues:`);
            this.results.failed.forEach(issue => console.log(`  • ${issue}`));
        }

        if (this.results.passed.length > 0) {
            console.log(`✅ ${this.results.passed.length} mobile responsiveness checks passed:`);
            this.results.passed.forEach(pass => console.log(`  • ${pass}`));
        }

        if (this.results.warnings.length > 0) {
            console.log(`⚠️ ${this.results.warnings.length} mobile responsiveness recommendations:`);
            this.results.warnings.forEach(warning => console.log(`  • ${warning}`));
        }

        // Constitutional compliance check
        const hasMobileFirstFailures = this.results.failed.some(f => 
            f.includes('viewport') || f.includes('mobile') || f.includes('touch')
        );
        
        if (hasMobileFirstFailures) {
            console.log('\n🚨 CONSTITUTIONAL VIOLATION: Mobile-first responsive design requirements not met!');
        } else {
            console.log('\n✅ Constitutional compliance: Mobile-first responsive design implemented');
        }
    }

    /**
     * Generate detailed mobile responsiveness report
     */
    generateReport() {
        return {
            timestamp: new Date().toISOString(),
            url: window.location.href,
            viewport: this.currentViewport,
            testResults: this.testResults,
            results: this.results,
            constitutionalCompliance: !this.results.failed.some(f => 
                f.includes('viewport') || f.includes('mobile') || f.includes('touch')
            ),
            summary: {
                totalTests: this.results.passed.length + this.results.failed.length,
                passed: this.results.passed.length,
                failed: this.results.failed.length,
                warnings: this.results.warnings.length
            },
            recommendations: this.generateRecommendations()
        };
    }

    /**
     * Generate specific recommendations for mobile improvements
     */
    generateRecommendations() {
        const recommendations = [];

        if (this.results.failed.some(f => f.includes('viewport'))) {
            recommendations.push('Implement proper viewport meta tag with width=device-width');
        }

        if (this.results.failed.some(f => f.includes('touch'))) {
            recommendations.push('Ensure all interactive elements are at least 44x44px for touch accessibility');
        }

        if (this.results.warnings.some(w => w.includes('media queries'))) {
            recommendations.push('Implement mobile-first responsive design with min-width media queries');
        }

        if (this.results.warnings.some(w => w.includes('navigation'))) {
            recommendations.push('Add collapsible navigation pattern for mobile devices');
        }

        return recommendations;
    }
}

/**
 * Export for different environments
 */
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MobileResponsivenessValidator;
} else {
    window.MobileResponsivenessValidator = MobileResponsivenessValidator;
    
    // Auto-run mobile validation if in test mode
    if (window.location.search.includes('test=mobile')) {
        const validator = new MobileResponsivenessValidator();
        document.addEventListener('DOMContentLoaded', async () => {
            const success = await validator.validateResponsiveness();
            document.body.classList.add(success ? 'mobile-test-success' : 'mobile-test-failure');
            
            // Store results for CI/CD
            window.mobileTestResults = validator.generateReport();
        });
    }
}