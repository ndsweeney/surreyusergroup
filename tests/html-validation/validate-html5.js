/**
 * HTML5 Semantic Markup Validation
 * Validates HTML structure, accessibility, and semantic correctness
 */

class HTMLValidator {
    constructor() {
        this.errors = [];
        this.warnings = [];
        this.accessibilityIssues = [];
    }

    /**
     * Main validation function
     */
    validatePage(document = window.document) {
        console.log('🔍 Starting HTML5 validation...');
        
        this.validateDocumentStructure(document);
        this.validateSemanticHTML(document);
        this.validateAccessibility(document);
        this.validatePerformance(document);
        this.validateSEO(document);
        
        this.reportResults();
        return this.errors.length === 0;
    }

    /**
     * Validate basic document structure
     */
    validateDocumentStructure(document) {
        console.log('📋 Validating document structure...');

        // Check DOCTYPE
        if (!document.doctype || document.doctype.name !== 'html') {
            this.addError('Document must have HTML5 DOCTYPE declaration');
        }

        // Check html element
        const htmlElement = document.documentElement;
        if (!htmlElement.hasAttribute('lang')) {
            this.addError('HTML element must have lang attribute');
        }

        // Check required meta tags
        this.validateRequiredMetaTags(document);

        // Check head structure
        this.validateHeadStructure(document);

        // Check body structure
        this.validateBodyStructure(document);
    }

    /**
     * Validate required meta tags
     */
    validateRequiredMetaTags(document) {
        const requiredMeta = [
            { selector: 'meta[charset]', error: 'Missing charset meta tag' },
            { selector: 'meta[name="viewport"]', error: 'Missing viewport meta tag' },
            { selector: 'title', error: 'Missing title tag' }
        ];

        requiredMeta.forEach(meta => {
            if (!document.querySelector(meta.selector)) {
                this.addError(meta.error);
            }
        });

        // Validate viewport meta tag content
        const viewport = document.querySelector('meta[name="viewport"]');
        if (viewport && !viewport.getAttribute('content').includes('width=device-width')) {
            this.addWarning('Viewport should include width=device-width for responsive design');
        }
    }

    /**
     * Validate head structure
     */
    validateHeadStructure(document) {
        const head = document.head;
        
        // Check title length
        const title = document.querySelector('title');
        if (title) {
            const titleText = title.textContent.trim();
            if (titleText.length < 10 || titleText.length > 60) {
                this.addWarning(`Title should be 10-60 characters (current: ${titleText.length})`);
            }
        }

        // Check meta description
        const description = document.querySelector('meta[name="description"]');
        if (description) {
            const content = description.getAttribute('content');
            if (content && (content.length < 120 || content.length > 160)) {
                this.addWarning(`Meta description should be 120-160 characters (current: ${content.length})`);
            }
        }

        // Check for critical CSS
        const stylesheets = document.querySelectorAll('link[rel="stylesheet"]');
        if (stylesheets.length === 0) {
            this.addWarning('No CSS stylesheets found');
        }
    }

    /**
     * Validate body structure and semantic elements
     */
    validateBodyStructure(document) {
        const body = document.body;
        if (!body) {
            this.addError('Document must have a body element');
            return;
        }

        // Check for skip link
        const skipLink = document.querySelector('a[href="#main-content"], a[href*="skip"]');
        if (!skipLink) {
            this.addAccessibilityIssue('Missing skip to main content link');
        }

        // Validate landmark elements
        this.validateLandmarks(document);

        // Validate heading hierarchy
        this.validateHeadingHierarchy(document);
    }

    /**
     * Validate semantic HTML5 landmarks
     */
    validateLandmarks(document) {
        console.log('🏗️ Validating semantic landmarks...');

        const requiredLandmarks = [
            { selector: 'header, [role="banner"]', name: 'header/banner' },
            { selector: 'main, [role="main"]', name: 'main' },
            { selector: 'nav, [role="navigation"]', name: 'navigation' },
            { selector: 'footer, [role="contentinfo"]', name: 'footer/contentinfo' }
        ];

        requiredLandmarks.forEach(landmark => {
            if (!document.querySelector(landmark.selector)) {
                this.addError(`Missing ${landmark.name} landmark`);
            }
        });

        // Check for multiple main elements
        const mainElements = document.querySelectorAll('main, [role="main"]');
        if (mainElements.length > 1) {
            this.addError('Document should have only one main element');
        }

        // Validate navigation labels
        const navElements = document.querySelectorAll('nav');
        navElements.forEach((nav, index) => {
            if (!nav.hasAttribute('aria-label') && !nav.hasAttribute('aria-labelledby')) {
                if (navElements.length > 1) {
                    this.addAccessibilityIssue(`Navigation element ${index + 1} needs aria-label for distinction`);
                }
            }
        });
    }

    /**
     * Validate heading hierarchy
     */
    validateHeadingHierarchy(document) {
        console.log('📑 Validating heading hierarchy...');

        const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
        
        if (headings.length === 0) {
            this.addWarning('No headings found in document');
            return;
        }

        // Check for H1
        const h1Elements = document.querySelectorAll('h1');
        if (h1Elements.length === 0) {
            this.addError('Document must have at least one H1 element');
        } else if (h1Elements.length > 1) {
            this.addWarning('Document has multiple H1 elements - consider using H2-H6 for subheadings');
        }

        // Check heading sequence
        let previousLevel = 0;
        headings.forEach((heading, index) => {
            const level = parseInt(heading.tagName.charAt(1));
            
            if (level > previousLevel + 1) {
                this.addError(`Heading hierarchy skips levels: ${heading.tagName} after H${previousLevel} (element ${index + 1})`);
            }
            
            // Check if heading has content
            if (!heading.textContent.trim()) {
                this.addError(`Empty heading element: ${heading.tagName} (element ${index + 1})`);
            }
            
            previousLevel = level;
        });
    }

    /**
     * Validate accessibility features
     */
    validateAccessibility(document) {
        console.log('♿ Validating accessibility...');

        // Check images
        this.validateImages(document);

        // Check interactive elements
        this.validateInteractiveElements(document);

        // Check color and contrast (basic checks)
        this.validateColorContrast(document);

        // Check keyboard navigation
        this.validateKeyboardNavigation(document);
    }

    /**
     * Validate images and media
     */
    validateImages(document) {
        const images = document.querySelectorAll('img');
        
        images.forEach((img, index) => {
            // Check alt text
            if (!img.hasAttribute('alt')) {
                this.addAccessibilityIssue(`Image ${index + 1} missing alt attribute`);
            } else if (img.getAttribute('alt').trim() === '' && !img.hasAttribute('role')) {
                // Empty alt is okay for decorative images, but should be intentional
                this.addWarning(`Image ${index + 1} has empty alt text - ensure this is decorative`);
            }

            // Check dimensions for performance
            if (!img.hasAttribute('width') || !img.hasAttribute('height')) {
                this.addWarning(`Image ${index + 1} missing width/height attributes (may cause layout shift)`);
            }

            // Check lazy loading
            if (index > 2 && !img.hasAttribute('loading')) {
                this.addWarning(`Image ${index + 1} could benefit from loading="lazy"`);
            }
        });
    }

    /**
     * Validate interactive elements
     */
    validateInteractiveElements(document) {
        const interactiveElements = document.querySelectorAll('a, button, input, select, textarea, [tabindex]');
        
        interactiveElements.forEach((element, index) => {
            // Check accessible names
            const hasAccessibleName = element.hasAttribute('aria-label') || 
                                     element.hasAttribute('aria-labelledby') ||
                                     element.textContent.trim() ||
                                     element.hasAttribute('title') ||
                                     (element.tagName === 'INPUT' && element.hasAttribute('placeholder'));

            if (!hasAccessibleName) {
                this.addAccessibilityIssue(`Interactive element ${element.tagName} (${index + 1}) lacks accessible name`);
            }

            // Check keyboard accessibility
            if (element.hasAttribute('tabindex')) {
                const tabindex = parseInt(element.getAttribute('tabindex'));
                if (tabindex > 0) {
                    this.addWarning(`Element uses positive tabindex (${tabindex}) - consider using 0 or -1`);
                }
            }

            // Check button types
            if (element.tagName === 'BUTTON' && !element.hasAttribute('type')) {
                this.addWarning('Button elements should have explicit type attribute');
            }

            // Check link targets
            if (element.tagName === 'A') {
                const href = element.getAttribute('href');
                if (!href || href === '#') {
                    this.addWarning('Link elements should have valid href attributes');
                }
                
                if (element.hasAttribute('target') && element.getAttribute('target') === '_blank') {
                    if (!element.hasAttribute('rel') || !element.getAttribute('rel').includes('noopener')) {
                        this.addWarning('External links should include rel="noopener" for security');
                    }
                }
            }
        });
    }

    /**
     * Basic color contrast validation
     */
    validateColorContrast(document) {
        // This is a simplified check - full contrast validation requires color analysis
        const elementsWithInlineStyles = document.querySelectorAll('[style*="color"]');
        
        elementsWithInlineStyles.forEach((element, index) => {
            this.addWarning(`Element ${index + 1} uses inline color styles - consider using CSS classes for maintainability`);
        });

        // Check for sufficient color indicators
        const colorOnlyElements = document.querySelectorAll('[style*="background-color"], .error, .success, .warning');
        if (colorOnlyElements.length > 0) {
            this.addWarning('Ensure color is not the only way to convey information (add text/icons)');
        }
    }

    /**
     * Validate keyboard navigation support
     */
    validateKeyboardNavigation(document) {
        const focusableElements = document.querySelectorAll(
            'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );

        if (focusableElements.length === 0) {
            this.addWarning('No focusable elements found - page may not be keyboard accessible');
        }

        // Check for focus indicators (CSS-based, so this is a basic check)
        const hasCustomFocus = document.querySelector('style, link[rel="stylesheet"]');
        if (!hasCustomFocus) {
            this.addWarning('Consider adding custom focus indicators for better keyboard navigation UX');
        }
    }

    /**
     * Validate performance-related HTML
     */
    validatePerformance(document) {
        console.log('⚡ Validating performance optimizations...');

        // Check resource hints
        const preloadLinks = document.querySelectorAll('link[rel="preload"]');
        const preconnectLinks = document.querySelectorAll('link[rel="preconnect"]');
        
        if (preloadLinks.length === 0) {
            this.addWarning('Consider preloading critical resources (fonts, CSS)');
        }

        // Check script loading
        const scripts = document.querySelectorAll('script[src]');
        scripts.forEach((script, index) => {
            if (!script.hasAttribute('defer') && !script.hasAttribute('async')) {
                this.addWarning(`Script ${index + 1} blocks rendering - consider defer or async`);
            }
        });

        // Check image formats
        const images = document.querySelectorAll('img[src]');
        images.forEach((img, index) => {
            const src = img.getAttribute('src');
            if (src && !src.includes('.webp') && !src.includes('.avif')) {
                this.addWarning(`Image ${index + 1} could use modern format (WebP/AVIF) for better performance`);
            }
        });
    }

    /**
     * Validate SEO elements
     */
    validateSEO(document) {
        console.log('🔍 Validating SEO elements...');

        // Check Open Graph tags
        const ogTags = document.querySelectorAll('meta[property^="og:"]');
        if (ogTags.length === 0) {
            this.addWarning('Missing Open Graph tags for social media sharing');
        }

        // Check Twitter Card tags
        const twitterTags = document.querySelectorAll('meta[name^="twitter:"]');
        if (twitterTags.length === 0) {
            this.addWarning('Missing Twitter Card tags for social media sharing');
        }

        // Check structured data
        const jsonLD = document.querySelectorAll('script[type="application/ld+json"]');
        if (jsonLD.length === 0) {
            this.addWarning('Consider adding structured data (JSON-LD) for better SEO');
        }
    }

    /**
     * Helper methods for error reporting
     */
    addError(message) {
        this.errors.push(message);
    }

    addWarning(message) {
        this.warnings.push(message);
    }

    addAccessibilityIssue(message) {
        this.accessibilityIssues.push(message);
    }

    /**
     * Report validation results
     */
    reportResults() {
        console.log('\n📊 HTML Validation Results:');
        
        if (this.errors.length === 0) {
            console.log('✅ No HTML validation errors found!');
        } else {
            console.log(`❌ Found ${this.errors.length} HTML errors:`);
            this.errors.forEach(error => console.log(`  • ${error}`));
        }

        if (this.accessibilityIssues.length > 0) {
            console.log(`♿ Found ${this.accessibilityIssues.length} accessibility issues:`);
            this.accessibilityIssues.forEach(issue => console.log(`  • ${issue}`));
        }

        if (this.warnings.length > 0) {
            console.log(`⚠️ Found ${this.warnings.length} recommendations:`);
            this.warnings.forEach(warning => console.log(`  • ${warning}`));
        }

        const totalIssues = this.errors.length + this.accessibilityIssues.length;
        return totalIssues === 0;
    }

    /**
     * Generate validation report for CI/CD
     */
    generateReport() {
        return {
            timestamp: new Date().toISOString(),
            url: window.location.href,
            errors: this.errors,
            accessibilityIssues: this.accessibilityIssues,
            warnings: this.warnings,
            passed: this.errors.length === 0 && this.accessibilityIssues.length === 0
        };
    }
}

/**
 * Export for different environments
 */
if (typeof module !== 'undefined' && module.exports) {
    // Node.js environment
    module.exports = HTMLValidator;
} else {
    // Browser environment
    window.HTMLValidator = HTMLValidator;
    
    // Auto-run validation if in test mode
    if (window.location.search.includes('test=html')) {
        const validator = new HTMLValidator();
        document.addEventListener('DOMContentLoaded', () => {
            const success = validator.validatePage();
            document.body.classList.add(success ? 'html-validation-success' : 'html-validation-failure');
        });
    }
}