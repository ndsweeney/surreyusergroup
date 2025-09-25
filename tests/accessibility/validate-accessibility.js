/**
 * Accessibility Testing Suite
 * WCAG 2.1 AA compliance validation
 * Constitutional requirement: Full accessibility compliance
 */

class AccessibilityValidator {
    constructor() {
        this.violations = [];
        this.warnings = [];
        this.passes = [];
        this.wcagLevels = ['A', 'AA', 'AAA'];
        this.currentLevel = 'AA'; // Constitutional requirement
        this.testResults = {
            perceivable: [],
            operable: [],
            understandable: [],
            robust: []
        };
    }

    /**
     * Main accessibility validation function
     */
    async validateAccessibility(document = window.document) {
        console.log('♿ Starting WCAG 2.1 AA accessibility validation...');
        
        // WCAG 2.1 Four Principles
        await this.validatePerceivable(document);
        await this.validateOperable(document);
        await this.validateUnderstandable(document);
        await this.validateRobust(document);
        
        // Additional comprehensive checks
        await this.validateKeyboardNavigation(document);
        await this.validateScreenReaderSupport(document);
        await this.validateColorContrast(document);
        
        this.reportResults();
        return this.violations.length === 0;
    }

    /**
     * WCAG Principle 1: Perceivable
     * Information and UI components must be presentable to users in ways they can perceive
     */
    async validatePerceivable(document) {
        console.log('👁️ Validating Perceivable (WCAG Principle 1)...');

        // 1.1 Text Alternatives
        this.validateTextAlternatives(document);

        // 1.2 Time-based Media
        this.validateTimeBasedMedia(document);

        // 1.3 Adaptable
        this.validateAdaptableContent(document);

        // 1.4 Distinguishable
        await this.validateDistinguishableContent(document);
    }

    /**
     * 1.1 Text Alternatives - Provide text alternatives for non-text content
     */
    validateTextAlternatives(document) {
        console.log('📝 Checking text alternatives...');

        // Images without alt text
        const images = document.querySelectorAll('img');
        images.forEach((img, index) => {
            if (!img.hasAttribute('alt')) {
                this.addViolation(
                    'WCAG 1.1.1',
                    `Image ${index + 1} missing alt attribute`,
                    'A',
                    img
                );
            } else {
                const altText = img.getAttribute('alt').trim();
                const src = img.getAttribute('src') || '';
                
                // Check for meaningless alt text
                const meaninglessTexts = ['image', 'picture', 'photo', 'img', src.split('/').pop()];
                if (meaninglessTexts.some(text => altText.toLowerCase().includes(text.toLowerCase()))) {
                    this.addWarning(
                        'WCAG 1.1.1',
                        `Image ${index + 1} has potentially meaningless alt text: "${altText}"`,
                        img
                    );
                }

                // Check alt text length (should be descriptive but not too long)
                if (altText.length > 125) {
                    this.addWarning(
                        'WCAG 1.1.1',
                        `Image ${index + 1} alt text is very long (${altText.length} chars) - consider using longdesc`,
                        img
                    );
                }
            }
        });

        // Input images (buttons, etc.)
        const inputImages = document.querySelectorAll('input[type="image"]');
        inputImages.forEach((input, index) => {
            if (!input.hasAttribute('alt') && !input.hasAttribute('aria-label')) {
                this.addViolation(
                    'WCAG 1.1.1',
                    `Input image ${index + 1} missing alt or aria-label`,
                    'A',
                    input
                );
            }
        });

        // Area elements in image maps
        const areas = document.querySelectorAll('area');
        areas.forEach((area, index) => {
            if (!area.hasAttribute('alt') && !area.hasAttribute('aria-label')) {
                this.addViolation(
                    'WCAG 1.1.1',
                    `Area element ${index + 1} missing alt text`,
                    'A',
                    area
                );
            }
        });

        // Icons without text alternatives
        const icons = document.querySelectorAll('[class*="icon"], [class*="fa-"], i');
        icons.forEach((icon, index) => {
            const hasTextAlternative = icon.hasAttribute('aria-label') ||
                                     icon.hasAttribute('aria-labelledby') ||
                                     icon.textContent.trim() ||
                                     icon.getAttribute('title');
            
            if (!hasTextAlternative && !icon.hasAttribute('aria-hidden')) {
                this.addWarning(
                    'WCAG 1.1.1',
                    `Icon ${index + 1} may need text alternative or aria-hidden`,
                    icon
                );
            }
        });
    }

    /**
     * 1.2 Time-based Media
     */
    validateTimeBasedMedia(document) {
        console.log('🎥 Checking time-based media...');

        // Video elements
        const videos = document.querySelectorAll('video');
        videos.forEach((video, index) => {
            const hasControls = video.hasAttribute('controls');
            const hasCaptions = video.querySelector('track[kind="captions"], track[kind="subtitles"]');
            
            if (!hasControls) {
                this.addViolation(
                    'WCAG 1.2.1',
                    `Video ${index + 1} missing controls attribute`,
                    'A',
                    video
                );
            }

            if (!hasCaptions && !video.hasAttribute('muted')) {
                this.addWarning(
                    'WCAG 1.2.2',
                    `Video ${index + 1} should have captions for accessibility`,
                    video
                );
            }

            // Check for audio description track
            const hasAudioDescription = video.querySelector('track[kind="descriptions"]');
            if (!hasAudioDescription) {
                this.addWarning(
                    'WCAG 1.2.5',
                    `Video ${index + 1} should consider audio descriptions for visual content`,
                    video
                );
            }
        });

        // Audio elements
        const audios = document.querySelectorAll('audio');
        audios.forEach((audio, index) => {
            if (!audio.hasAttribute('controls')) {
                this.addViolation(
                    'WCAG 1.2.1',
                    `Audio ${index + 1} missing controls attribute`,
                    'A',
                    audio
                );
            }
        });
    }

    /**
     * 1.3 Adaptable - Create content that can be presented in different ways without losing information
     */
    validateAdaptableContent(document) {
        console.log('🔄 Checking adaptable content...');

        // Heading hierarchy
        this.validateHeadingStructure(document);

        // Lists markup
        this.validateListMarkup(document);

        // Tables
        this.validateTableStructure(document);

        // Form labels
        this.validateFormLabels(document);

        // Landmark regions
        this.validateLandmarkRegions(document);
    }

    /**
     * Validate heading hierarchy (WCAG 1.3.1)
     */
    validateHeadingStructure(document) {
        const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
        
        if (headings.length === 0) {
            this.addWarning('WCAG 1.3.1', 'No headings found - content may lack structure');
            return;
        }

        // Check for H1
        const h1Count = document.querySelectorAll('h1').length;
        if (h1Count === 0) {
            this.addViolation('WCAG 1.3.1', 'Page missing H1 heading', 'A');
        } else if (h1Count > 1) {
            this.addWarning('WCAG 1.3.1', `Multiple H1 headings found (${h1Count}) - consider using H2-H6`);
        }

        // Check heading sequence
        let previousLevel = 0;
        headings.forEach((heading, index) => {
            const level = parseInt(heading.tagName.charAt(1));
            
            if (level > previousLevel + 1) {
                this.addViolation(
                    'WCAG 1.3.1',
                    `Heading hierarchy skips levels: ${heading.tagName} after H${previousLevel}`,
                    'A',
                    heading
                );
            }

            if (!heading.textContent.trim()) {
                this.addViolation(
                    'WCAG 1.3.1',
                    `Empty heading: ${heading.tagName} (element ${index + 1})`,
                    'A',
                    heading
                );
            }

            previousLevel = level;
        });
    }

    /**
     * Validate list markup
     */
    validateListMarkup(document) {
        // Check for proper list structure
        const listItems = document.querySelectorAll('li');
        listItems.forEach((li, index) => {
            const parent = li.parentElement;
            if (!parent || !['UL', 'OL', 'MENU'].includes(parent.tagName)) {
                this.addViolation(
                    'WCAG 1.3.1',
                    `List item ${index + 1} not properly contained in ul/ol`,
                    'A',
                    li
                );
            }
        });

        // Check for definition lists
        const definitionTerms = document.querySelectorAll('dt');
        definitionTerms.forEach((dt, index) => {
            const parent = dt.parentElement;
            if (!parent || parent.tagName !== 'DL') {
                this.addViolation(
                    'WCAG 1.3.1',
                    `Definition term ${index + 1} not in definition list`,
                    'A',
                    dt
                );
            }
        });
    }

    /**
     * Validate table structure
     */
    validateTableStructure(document) {
        const tables = document.querySelectorAll('table');
        tables.forEach((table, index) => {
            // Check for table headers
            const hasHeaders = table.querySelector('th');
            const hasScope = table.querySelector('th[scope]');
            
            if (!hasHeaders) {
                this.addViolation(
                    'WCAG 1.3.1',
                    `Table ${index + 1} missing header cells (th)`,
                    'A',
                    table
                );
            } else if (!hasScope && table.querySelectorAll('tr').length > 2) {
                this.addWarning(
                    'WCAG 1.3.1',
                    `Table ${index + 1} headers should use scope attribute for complex tables`,
                    table
                );
            }

            // Check for table caption
            const hasCaption = table.querySelector('caption');
            if (!hasCaption && !table.hasAttribute('aria-label')) {
                this.addWarning(
                    'WCAG 1.3.1',
                    `Table ${index + 1} should have caption or aria-label`,
                    table
                );
            }

            // Check for summary (deprecated but still useful)
            if (!table.hasAttribute('summary') && !table.hasAttribute('aria-describedby')) {
                this.addWarning(
                    'WCAG 1.3.1',
                    `Complex table ${index + 1} should have summary or description`,
                    table
                );
            }
        });
    }

    /**
     * Validate form labels
     */
    validateFormLabels(document) {
        const formControls = document.querySelectorAll('input, select, textarea');
        formControls.forEach((control, index) => {
            const type = control.type;
            
            // Skip hidden inputs
            if (type === 'hidden') return;

            const hasLabel = this.hasAccessibleLabel(control);
            
            if (!hasLabel) {
                this.addViolation(
                    'WCAG 1.3.1',
                    `Form control ${index + 1} (${type}) missing accessible label`,
                    'A',
                    control
                );
            }

            // Check for required field indicators
            if (control.hasAttribute('required')) {
                const hasRequiredIndicator = control.hasAttribute('aria-required') ||
                                           this.hasRequiredIndicatorInLabel(control);
                
                if (!hasRequiredIndicator) {
                    this.addWarning(
                        'WCAG 1.3.1',
                        `Required field ${index + 1} should indicate required status`,
                        control
                    );
                }
            }
        });
    }

    /**
     * Check if element has accessible label
     */
    hasAccessibleLabel(element) {
        // Explicit label
        const id = element.getAttribute('id');
        if (id && document.querySelector(`label[for="${id}"]`)) return true;

        // Implicit label (wrapped)
        if (element.closest('label')) return true;

        // ARIA label
        if (element.hasAttribute('aria-label')) return true;
        if (element.hasAttribute('aria-labelledby')) return true;

        // Title (not ideal but counts)
        if (element.hasAttribute('title')) return true;

        // Placeholder (not recommended as sole label)
        if (element.hasAttribute('placeholder')) {
            this.addWarning(
                'WCAG 1.3.1',
                'Placeholder should not be the only form of labeling',
                element
            );
            return true;
        }

        return false;
    }

    /**
     * Check for required indicator in label
     */
    hasRequiredIndicatorInLabel(element) {
        const label = document.querySelector(`label[for="${element.id}"]`) || element.closest('label');
        if (!label) return false;

        const labelText = label.textContent.toLowerCase();
        return labelText.includes('required') || 
               labelText.includes('*') || 
               label.querySelector('[aria-hidden]');
    }

    /**
     * Validate landmark regions
     */
    validateLandmarkRegions(document) {
        const landmarks = {
            banner: document.querySelectorAll('header, [role="banner"]'),
            navigation: document.querySelectorAll('nav, [role="navigation"]'),
            main: document.querySelectorAll('main, [role="main"]'),
            complementary: document.querySelectorAll('aside, [role="complementary"]'),
            contentinfo: document.querySelectorAll('footer, [role="contentinfo"]')
        };

        // Check for main landmark
        if (landmarks.main.length === 0) {
            this.addViolation(
                'WCAG 1.3.1',
                'Page missing main landmark',
                'A'
            );
        } else if (landmarks.main.length > 1) {
            this.addViolation(
                'WCAG 1.3.1',
                'Page has multiple main landmarks',
                'A'
            );
        }

        // Check navigation labeling
        if (landmarks.navigation.length > 1) {
            landmarks.navigation.forEach((nav, index) => {
                if (!nav.hasAttribute('aria-label') && !nav.hasAttribute('aria-labelledby')) {
                    this.addWarning(
                        'WCAG 1.3.1',
                        `Navigation ${index + 1} needs unique label when multiple nav elements exist`,
                        nav
                    );
                }
            });
        }
    }

    /**
     * WCAG Principle 2: Operable
     * User interface components and navigation must be operable
     */
    async validateOperable(document) {
        console.log('⌨️ Validating Operable (WCAG Principle 2)...');

        // 2.1 Keyboard Accessible
        this.validateKeyboardAccessibility(document);

        // 2.2 Enough Time
        this.validateTimingRequirements(document);

        // 2.3 Seizures and Physical Reactions
        this.validateSeizureContent(document);

        // 2.4 Navigable
        this.validateNavigableContent(document);

        // 2.5 Input Modalities
        this.validateInputModalities(document);
    }

    /**
     * 2.1 Keyboard Accessibility
     */
    validateKeyboardAccessibility(document) {
        console.log('⌨️ Checking keyboard accessibility...');

        // Check focusable elements
        const focusableElements = document.querySelectorAll(
            'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable]'
        );

        if (focusableElements.length === 0) {
            this.addViolation(
                'WCAG 2.1.1',
                'No keyboard accessible elements found',
                'A'
            );
        }

        // Check for keyboard traps
        let hasTabIndex = false;
        focusableElements.forEach((element, index) => {
            const tabIndex = element.getAttribute('tabindex');
            
            if (tabIndex !== null) {
                hasTabIndex = true;
                const tabIndexValue = parseInt(tabIndex);
                
                if (tabIndexValue > 0) {
                    this.addWarning(
                        'WCAG 2.1.1',
                        `Element ${index + 1} uses positive tabindex (${tabIndexValue}) - may disrupt tab order`,
                        element
                    );
                }
            }

            // Check for missing focus indicators
            this.checkFocusIndicator(element, index);
        });

        // Check for skip links
        const skipLinks = document.querySelectorAll('a[href*="#"], a[href*="skip"]');
        let hasSkipLink = false;
        skipLinks.forEach(link => {
            const href = link.getAttribute('href');
            const text = link.textContent.toLowerCase();
            if (text.includes('skip') || text.includes('jump')) {
                hasSkipLink = true;
            }
        });

        if (!hasSkipLink && focusableElements.length > 10) {
            this.addWarning(
                'WCAG 2.1.1',
                'Consider adding skip navigation links for better keyboard accessibility'
            );
        }
    }

    /**
     * Check focus indicator
     */
    checkFocusIndicator(element, index) {
        // This is a basic check - full validation would require CSS analysis
        const style = window.getComputedStyle(element);
        const hasOutline = style.outline !== 'none' && style.outline !== '0px';
        
        // Check if element removes focus outline
        if (element.style.outline === 'none' || element.style.outline === '0') {
            this.addWarning(
                'WCAG 2.1.1',
                `Element ${index + 1} removes focus outline - ensure alternative focus indicator exists`,
                element
            );
        }
    }

    /**
     * 2.4 Navigable
     */
    validateNavigableContent(document) {
        // Check page title
        const title = document.querySelector('title');
        if (!title || !title.textContent.trim()) {
            this.addViolation(
                'WCAG 2.4.2',
                'Page missing descriptive title',
                'A'
            );
        }

        // Check link context
        const links = document.querySelectorAll('a[href]');
        links.forEach((link, index) => {
            const linkText = link.textContent.trim();
            
            if (!linkText) {
                this.addViolation(
                    'WCAG 2.4.4',
                    `Link ${index + 1} has no accessible text`,
                    'A',
                    link
                );
            } else if (linkText.toLowerCase() === 'click here' || 
                      linkText.toLowerCase() === 'read more' ||
                      linkText.toLowerCase() === 'more') {
                this.addWarning(
                    'WCAG 2.4.4',
                    `Link ${index + 1} text "${linkText}" is not descriptive`,
                    link
                );
            }
        });

        // Check for multiple ways to find content
        const hasSearch = document.querySelector('input[type="search"], [role="search"]');
        const hasSitemap = document.querySelector('a[href*="sitemap"]');
        const hasNavigation = document.querySelector('nav, [role="navigation"]');
        
        if (!hasSearch && !hasSitemap && document.querySelectorAll('a').length > 20) {
            this.addWarning(
                'WCAG 2.4.5',
                'Large sites should provide multiple ways to find content (search, sitemap, etc.)'
            );
        }
    }

    /**
     * WCAG Principle 3: Understandable
     * Information and the operation of user interface must be understandable
     */
    async validateUnderstandable(document) {
        console.log('🧠 Validating Understandable (WCAG Principle 3)...');

        // 3.1 Readable
        this.validateReadableContent(document);

        // 3.2 Predictable
        this.validatePredictableContent(document);

        // 3.3 Input Assistance
        this.validateInputAssistance(document);
    }

    /**
     * 3.1 Readable
     */
    validateReadableContent(document) {
        // Check language declaration
        const html = document.documentElement;
        if (!html.hasAttribute('lang')) {
            this.addViolation(
                'WCAG 3.1.1',
                'HTML element missing lang attribute',
                'A',
                html
            );
        }

        // Check for language changes
        const elementsWithLang = document.querySelectorAll('[lang]');
        elementsWithLang.forEach((element, index) => {
            const lang = element.getAttribute('lang');
            if (!lang || lang.length < 2) {
                this.addWarning(
                    'WCAG 3.1.2',
                    `Element ${index + 1} has invalid language code: "${lang}"`,
                    element
                );
            }
        });
    }

    /**
     * 3.3 Input Assistance
     */
    validateInputAssistance(document) {
        const formControls = document.querySelectorAll('input, select, textarea');
        
        formControls.forEach((control, index) => {
            // Check for error identification
            const hasErrorMessage = control.hasAttribute('aria-describedby') ||
                                  control.hasAttribute('aria-invalid') ||
                                  control.closest('.error, .invalid');

            if (control.hasAttribute('required') && !hasErrorMessage) {
                this.addWarning(
                    'WCAG 3.3.1',
                    `Required field ${index + 1} should have error identification mechanism`,
                    control
                );
            }

            // Check for input suggestions
            if (control.type === 'email' || control.type === 'password') {
                const hasAutocomplete = control.hasAttribute('autocomplete');
                if (!hasAutocomplete) {
                    this.addWarning(
                        'WCAG 3.3.7',
                        `Input ${index + 1} (${control.type}) should use autocomplete attribute`,
                        control
                    );
                }
            }
        });
    }

    /**
     * WCAG Principle 4: Robust
     * Content must be robust enough to be interpreted by assistive technologies
     */
    async validateRobust(document) {
        console.log('🔧 Validating Robust (WCAG Principle 4)...');

        // 4.1 Compatible
        this.validateCompatibleContent(document);
    }

    /**
     * 4.1 Compatible
     */
    validateCompatibleContent(document) {
        // Check for valid HTML structure
        this.validateHTMLStructure(document);

        // Check ARIA usage
        this.validateARIAUsage(document);

        // Check for assistive technology compatibility
        this.validateAssistiveTechCompatibility(document);
    }

    /**
     * Validate ARIA usage
     */
    validateARIAUsage(document) {
        const elementsWithAria = document.querySelectorAll('[aria-label], [aria-labelledby], [aria-describedby], [role]');
        
        elementsWithAria.forEach((element, index) => {
            // Check for valid ARIA attributes
            const ariaAttributes = Array.from(element.attributes).filter(attr => 
                attr.name.startsWith('aria-')
            );

            ariaAttributes.forEach(attr => {
                if (!this.isValidARIAAttribute(attr.name)) {
                    this.addWarning(
                        'WCAG 4.1.2',
                        `Element ${index + 1} uses unknown ARIA attribute: ${attr.name}`,
                        element
                    );
                }
            });

            // Check role validity
            const role = element.getAttribute('role');
            if (role && !this.isValidARIARole(role)) {
                this.addWarning(
                    'WCAG 4.1.2',
                    `Element ${index + 1} uses invalid ARIA role: ${role}`,
                    element
                );
            }
        });
    }

    /**
     * Validate color contrast (basic implementation)
     */
    async validateColorContrast(document) {
        console.log('🎨 Checking color contrast...');
        
        // This is a simplified implementation
        // Full contrast checking requires sophisticated color analysis
        
        const textElements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, div, a, button, label');
        let contrastWarnings = 0;

        textElements.forEach((element, index) => {
            const style = window.getComputedStyle(element);
            const color = style.color;
            const backgroundColor = style.backgroundColor;
            
            // Basic check for very light text on light backgrounds or vice versa
            if (this.isPotentialContrastIssue(color, backgroundColor)) {
                contrastWarnings++;
                if (contrastWarnings <= 5) { // Limit warnings to avoid spam
                    this.addWarning(
                        'WCAG 1.4.3',
                        `Element ${index + 1} may have contrast issues - verify 4.5:1 ratio for normal text`,
                        element
                    );
                }
            }
        });

        if (contrastWarnings > 5) {
            this.addWarning(
                'WCAG 1.4.3',
                `${contrastWarnings} elements may have contrast issues - run detailed color contrast analysis`
            );
        }
    }

    /**
     * Basic contrast issue detection
     */
    isPotentialContrastIssue(color, backgroundColor) {
        // Very basic heuristic - real implementation would calculate actual contrast ratios
        const colorLightness = this.getColorLightness(color);
        const bgLightness = this.getColorLightness(backgroundColor);
        
        // Flag if both are very light or very dark
        return Math.abs(colorLightness - bgLightness) < 0.3;
    }

    /**
     * Get rough lightness value from color
     */
    getColorLightness(color) {
        // Simplified lightness calculation
        if (!color || color === 'rgba(0, 0, 0, 0)') return 1; // transparent
        if (color.includes('rgb')) {
            const matches = color.match(/\d+/g);
            if (matches && matches.length >= 3) {
                const [r, g, b] = matches.map(n => parseInt(n) / 255);
                return 0.299 * r + 0.587 * g + 0.114 * b;
            }
        }
        return 0.5; // Default middle value
    }

    /**
     * Check if ARIA attribute is valid
     */
    isValidARIAAttribute(attribute) {
        const validARIAAttributes = [
            'aria-label', 'aria-labelledby', 'aria-describedby', 'aria-hidden',
            'aria-expanded', 'aria-pressed', 'aria-checked', 'aria-selected',
            'aria-current', 'aria-live', 'aria-atomic', 'aria-relevant',
            'aria-busy', 'aria-controls', 'aria-owns', 'aria-flowto',
            'aria-haspopup', 'aria-haspopup', 'aria-invalid', 'aria-required',
            'aria-readonly', 'aria-disabled', 'aria-multiline', 'aria-multiselectable',
            'aria-orientation', 'aria-sort', 'aria-valuemin', 'aria-valuemax',
            'aria-valuenow', 'aria-valuetext', 'aria-level', 'aria-posinset',
            'aria-setsize', 'aria-rowcount', 'aria-colcount', 'aria-rowindex',
            'aria-colindex', 'aria-colspan', 'aria-rowspan'
        ];
        return validARIAAttributes.includes(attribute);
    }

    /**
     * Check if ARIA role is valid
     */
    isValidARIARole(role) {
        const validRoles = [
            'alert', 'alertdialog', 'application', 'article', 'banner',
            'button', 'cell', 'checkbox', 'columnheader', 'combobox',
            'complementary', 'contentinfo', 'definition', 'dialog',
            'directory', 'document', 'feed', 'figure', 'form', 'grid',
            'gridcell', 'group', 'heading', 'img', 'link', 'list',
            'listbox', 'listitem', 'log', 'main', 'marquee', 'math',
            'menu', 'menubar', 'menuitem', 'menuitemcheckbox',
            'menuitemradio', 'navigation', 'none', 'note', 'option',
            'presentation', 'progressbar', 'radio', 'radiogroup',
            'region', 'row', 'rowgroup', 'rowheader', 'scrollbar',
            'search', 'searchbox', 'separator', 'slider', 'spinbutton',
            'status', 'switch', 'tab', 'table', 'tablist', 'tabpanel',
            'term', 'textbox', 'timer', 'toolbar', 'tooltip', 'tree',
            'treegrid', 'treeitem'
        ];
        return validRoles.includes(role);
    }

    /**
     * Helper methods for result tracking
     */
    addViolation(wcagReference, message, level = 'AA', element = null) {
        this.violations.push({
            type: 'violation',
            wcag: wcagReference,
            level: level,
            message: message,
            element: element ? this.getElementSelector(element) : null
        });
    }

    addWarning(wcagReference, message, element = null) {
        this.warnings.push({
            type: 'warning',
            wcag: wcagReference,
            message: message,
            element: element ? this.getElementSelector(element) : null
        });
    }

    addPass(wcagReference, message) {
        this.passes.push({
            type: 'pass',
            wcag: wcagReference,
            message: message
        });
    }

    /**
     * Get CSS selector for element
     */
    getElementSelector(element) {
        if (element.id) return `#${element.id}`;
        if (element.className) return `${element.tagName.toLowerCase()}.${element.className.split(' ')[0]}`;
        return element.tagName.toLowerCase();
    }

    /**
     * Report accessibility results
     */
    reportResults() {
        console.log('\n♿ Accessibility Validation Results (WCAG 2.1 AA):');
        
        if (this.violations.length === 0) {
            console.log('✅ No WCAG violations found!');
        } else {
            console.log(`❌ Found ${this.violations.length} WCAG violations:`);
            this.violations.forEach(violation => {
                console.log(`  • ${violation.wcag} (${violation.level}): ${violation.message}`);
            });
        }

        if (this.warnings.length > 0) {
            console.log(`⚠️ Found ${this.warnings.length} accessibility recommendations:`);
            this.warnings.forEach(warning => {
                console.log(`  • ${warning.wcag}: ${warning.message}`);
            });
        }

        if (this.passes.length > 0) {
            console.log(`✅ ${this.passes.length} accessibility checks passed`);
        }

        // Constitutional compliance check
        const hasLevelAAViolations = this.violations.some(v => v.level === 'AA' || v.level === 'A');
        if (hasLevelAAViolations) {
            console.log('\n🚨 CONSTITUTIONAL VIOLATION: WCAG 2.1 AA compliance not met!');
        } else {
            console.log('\n✅ Constitutional compliance: WCAG 2.1 AA requirements met');
        }
    }

    /**
     * Generate detailed accessibility report
     */
    generateReport() {
        return {
            timestamp: new Date().toISOString(),
            url: window.location.href,
            wcagLevel: this.currentLevel,
            violations: this.violations,
            warnings: this.warnings,
            passes: this.passes,
            constitutionalCompliance: this.violations.filter(v => v.level === 'AA' || v.level === 'A').length === 0,
            summary: {
                totalViolations: this.violations.length,
                levelAViolations: this.violations.filter(v => v.level === 'A').length,
                levelAAViolations: this.violations.filter(v => v.level === 'AA').length,
                warnings: this.warnings.length,
                passes: this.passes.length
            }
        };
    }
}

/**
 * Export for different environments
 */
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AccessibilityValidator;
} else {
    window.AccessibilityValidator = AccessibilityValidator;
    
    // Auto-run accessibility validation if in test mode
    if (window.location.search.includes('test=accessibility')) {
        const validator = new AccessibilityValidator();
        document.addEventListener('DOMContentLoaded', async () => {
            const success = await validator.validateAccessibility();
            document.body.classList.add(success ? 'accessibility-test-success' : 'accessibility-test-failure');
            
            // Store results for CI/CD
            window.accessibilityTestResults = validator.generateReport();
        });
    }
}