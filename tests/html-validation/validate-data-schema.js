/**
 * Data Schema Validation Tests
 * Validates podcasts.json and site-config.json against expected schemas
 */

class DataSchemaValidator {
    constructor() {
        this.errors = [];
        this.warnings = [];
    }

    /**
     * Main validation function - loads and validates all data files
     */
    async validateAllData() {
        console.log('🔍 Starting data schema validation...');
        
        try {
            // Load data files
            const podcastData = await this.loadJSON('/data/podcasts.json');
            const siteConfig = await this.loadJSON('/data/site-config.json');
            
            // Validate schemas
            this.validatePodcastSchema(podcastData);
            this.validateSiteConfigSchema(siteConfig);
            
            // Report results
            this.reportResults();
            
            return this.errors.length === 0;
        } catch (error) {
            console.error('❌ Fatal error during validation:', error);
            return false;
        }
    }

    /**
     * Load and parse JSON file
     */
    async loadJSON(url) {
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Failed to load ${url}: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            this.addError(`Failed to load or parse ${url}: ${error.message}`);
            throw error;
        }
    }

    /**
     * Validate podcast data schema
     */
    validatePodcastSchema(data) {
        console.log('📋 Validating podcast schema...');

        // Validate root structure
        this.validateRequired(data, ['podcasts', 'series', 'metadata'], 'Root object');

        if (data.podcasts) {
            this.validateArray(data.podcasts, 'podcasts');
            data.podcasts.forEach((podcast, index) => {
                this.validatePodcastObject(podcast, `podcasts[${index}]`);
            });
        }

        if (data.series) {
            this.validateArray(data.series, 'series');
            data.series.forEach((series, index) => {
                this.validateSeriesObject(series, `series[${index}]`);
            });
        }

        if (data.metadata) {
            this.validateMetadataObject(data.metadata, 'metadata');
        }
    }

    /**
     * Validate individual podcast object
     */
    validatePodcastObject(podcast, path) {
        const requiredFields = ['id', 'title', 'description', 'duration', 'publishDate', 'thumbnailUrl', 'videoUrl'];
        this.validateRequired(podcast, requiredFields, path);

        // Validate field formats
        if (podcast.id) {
            this.validatePattern(podcast.id, /^[a-z0-9-]+$/, `${path}.id`, 'ID must be lowercase alphanumeric with hyphens');
        }

        if (podcast.title) {
            this.validateStringLength(podcast.title, 1, 100, `${path}.title`);
        }

        if (podcast.description) {
            this.validateStringLength(podcast.description, 10, 500, `${path}.description`);
        }

        if (podcast.duration) {
            this.validatePattern(podcast.duration, /^\d{1,2}:\d{2}:\d{2}$/, `${path}.duration`, 'Duration must be in HH:MM:SS format');
        }

        if (podcast.publishDate) {
            this.validateISO8601Date(podcast.publishDate, `${path}.publishDate`);
        }

        if (podcast.videoUrl) {
            this.validateURL(podcast.videoUrl, `${path}.videoUrl`);
        }

        if (podcast.thumbnailUrl) {
            this.validateURL(podcast.thumbnailUrl, `${path}.thumbnailUrl`);
        }

        if (podcast.rating !== undefined) {
            this.validateNumberRange(podcast.rating, 1.0, 5.0, `${path}.rating`);
        }

        if (podcast.viewCount !== undefined) {
            this.validateNumber(podcast.viewCount, `${path}.viewCount`, 'integer', 0);
        }

        if (podcast.tags) {
            this.validateArray(podcast.tags, `${path}.tags`);
            if (podcast.tags.length > 10) {
                this.addWarning(`${path}.tags has more than 10 tags (${podcast.tags.length})`);
            }
        }
    }

    /**
     * Validate series object
     */
    validateSeriesObject(series, path) {
        const requiredFields = ['id', 'name', 'description'];
        this.validateRequired(series, requiredFields, path);

        if (series.name) {
            this.validateStringLength(series.name, 1, 50, `${path}.name`);
        }

        if (series.description) {
            this.validateStringLength(series.description, 10, 300, `${path}.description`);
        }
    }

    /**
     * Validate metadata object
     */
    validateMetadataObject(metadata, path) {
        if (metadata.totalPodcasts !== undefined) {
            this.validateNumber(metadata.totalPodcasts, `${path}.totalPodcasts`, 'integer', 0);
        }

        if (metadata.lastUpdated) {
            this.validateISO8601Date(metadata.lastUpdated, `${path}.lastUpdated`);
        }

        if (metadata.version) {
            this.validatePattern(metadata.version, /^\d+\.\d+\.\d+$/, `${path}.version`, 'Version must be in semver format (x.y.z)');
        }
    }

    /**
     * Validate site configuration schema
     */
    validateSiteConfigSchema(data) {
        console.log('⚙️ Validating site config schema...');

        this.validateRequired(data, ['site'], 'Root object');

        if (data.site) {
            const site = data.site;
            
            // Required site fields
            this.validateRequired(site, ['name', 'pagination', 'categories', 'sortOptions'], 'site');

            // Validate pagination settings
            if (site.pagination) {
                this.validateRequired(site.pagination, ['defaultItemsPerPage', 'maxItemsPerPage'], 'site.pagination');
                
                if (site.pagination.defaultItemsPerPage) {
                    this.validateNumberRange(site.pagination.defaultItemsPerPage, 12, 48, 'site.pagination.defaultItemsPerPage');
                }
                
                if (site.pagination.maxItemsPerPage) {
                    this.validateNumberRange(site.pagination.maxItemsPerPage, 12, 48, 'site.pagination.maxItemsPerPage');
                }
            }

            // Validate categories
            if (site.categories) {
                this.validateArray(site.categories, 'site.categories');
            }

            // Validate sort options
            if (site.sortOptions) {
                this.validateArray(site.sortOptions, 'site.sortOptions');
                site.sortOptions.forEach((option, index) => {
                    this.validateRequired(option, ['value', 'label'], `site.sortOptions[${index}]`);
                });
            }

            // Validate navigation if present
            if (site.navigation && site.navigation.primary) {
                site.navigation.primary.forEach((navItem, index) => {
                    this.validateRequired(navItem, ['label', 'url'], `site.navigation.primary[${index}]`);
                });
            }
        }
    }

    /**
     * Validation helper methods
     */
    validateRequired(obj, fields, path) {
        fields.forEach(field => {
            if (!obj.hasOwnProperty(field) || obj[field] === null || obj[field] === undefined) {
                this.addError(`${path} is missing required field: ${field}`);
            }
        });
    }

    validateArray(value, path) {
        if (!Array.isArray(value)) {
            this.addError(`${path} must be an array`);
        }
    }

    validateStringLength(value, min, max, path) {
        if (typeof value !== 'string') {
            this.addError(`${path} must be a string`);
            return;
        }
        
        if (value.length < min || value.length > max) {
            this.addError(`${path} must be between ${min} and ${max} characters (got ${value.length})`);
        }
    }

    validatePattern(value, pattern, path, description) {
        if (!pattern.test(value)) {
            this.addError(`${path} format invalid: ${description}`);
        }
    }

    validateISO8601Date(value, path) {
        const date = new Date(value);
        if (isNaN(date.getTime())) {
            this.addError(`${path} must be a valid ISO 8601 date string`);
        }
    }

    validateURL(value, path) {
        try {
            new URL(value);
        } catch (error) {
            this.addError(`${path} must be a valid URL`);
        }
    }

    validateNumber(value, path, type = 'number', min = null) {
        if (typeof value !== 'number') {
            this.addError(`${path} must be a number`);
            return;
        }

        if (type === 'integer' && !Number.isInteger(value)) {
            this.addError(`${path} must be an integer`);
        }

        if (min !== null && value < min) {
            this.addError(`${path} must be >= ${min}`);
        }
    }

    validateNumberRange(value, min, max, path) {
        this.validateNumber(value, path);
        if (typeof value === 'number' && (value < min || value > max)) {
            this.addError(`${path} must be between ${min} and ${max}`);
        }
    }

    addError(message) {
        this.errors.push(message);
    }

    addWarning(message) {
        this.warnings.push(message);
    }

    /**
     * Report validation results
     */
    reportResults() {
        console.log('\n📊 Validation Results:');
        
        if (this.errors.length === 0) {
            console.log('✅ All data schema validations passed!');
        } else {
            console.log(`❌ Found ${this.errors.length} validation errors:`);
            this.errors.forEach(error => console.log(`  • ${error}`));
        }

        if (this.warnings.length > 0) {
            console.log(`⚠️ Found ${this.warnings.length} warnings:`);
            this.warnings.forEach(warning => console.log(`  • ${warning}`));
        }

        return this.errors.length === 0;
    }
}

/**
 * Run validation when script loads
 */
if (typeof module !== 'undefined' && module.exports) {
    // Node.js environment
    module.exports = DataSchemaValidator;
} else {
    // Browser environment
    window.DataSchemaValidator = DataSchemaValidator;
    
    // Auto-run validation if in test mode
    if (window.location.search.includes('test=schema')) {
        const validator = new DataSchemaValidator();
        validator.validateAllData().then(success => {
            document.body.classList.add(success ? 'validation-success' : 'validation-failure');
        });
    }
}