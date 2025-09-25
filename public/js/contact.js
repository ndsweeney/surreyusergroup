// Contact Form Handling
class ContactForm {
    constructor() {
        this.form = document.querySelector('.contact-form');
        this.init();
    }

    init() {
        if (this.form) {
            this.form.addEventListener('submit', this.handleSubmit.bind(this));
        }
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const submitButton = this.form.querySelector('.form-submit');
        const originalText = submitButton.textContent;
        
        try {
            // Show loading state
            submitButton.textContent = 'Sending...';
            submitButton.disabled = true;
            
            // Get form data
            const formData = new FormData(this.form);
            const formObj = Object.fromEntries(formData);
            
            // Simulate form submission (replace with actual endpoint)
            await this.simulateSubmission(formObj);
            
            // Show success message
            this.showMessage('Thank you! Your message has been sent successfully.', 'success');
            
            // Reset form
            this.form.reset();
            
        } catch (error) {
            console.error('Form submission error:', error);
            this.showMessage('Sorry, there was an error sending your message. Please try again.', 'error');
        } finally {
            // Reset button state
            submitButton.textContent = originalText;
            submitButton.disabled = false;
        }
    }
    
    async simulateSubmission(data) {
        // In a real application, this would be an API call
        // For now, we'll simulate the submission
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate success most of the time, occasional failure for testing
                if (Math.random() > 0.1) {
                    console.log('Form submitted:', data);
                    resolve(data);
                } else {
                    reject(new Error('Simulated network error'));
                }
            }, 1500); // Simulate network delay
        });
    }
    
    showMessage(message, type) {
        // Remove any existing message
        const existingMessage = this.form.querySelector('.form-message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        // Create message element
        const messageEl = document.createElement('div');
        messageEl.className = `form-message form-message--${type}`;
        messageEl.textContent = message;
        
        // Insert before submit button
        const submitButton = this.form.querySelector('.form-submit');
        this.form.insertBefore(messageEl, submitButton);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.remove();
            }
        }, 5000);
    }
}

// Form validation enhancement
class FormValidation {
    constructor() {
        this.init();
    }
    
    init() {
        const form = document.querySelector('.contact-form');
        if (!form) return;
        
        const inputs = form.querySelectorAll('.form-input, .form-select, .form-textarea');
        
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });
    }
    
    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let message = '';
        
        // Required field validation
        if (field.hasAttribute('required') && !value) {
            isValid = false;
            message = 'This field is required';
        }
        
        // Email validation
        if (field.type === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                isValid = false;
                message = 'Please enter a valid email address';
            }
        }
        
        // Message length validation
        if (field.name === 'message' && value && value.length < 10) {
            isValid = false;
            message = 'Message must be at least 10 characters long';
        }
        
        this.displayFieldValidation(field, isValid, message);
        return isValid;
    }
    
    displayFieldValidation(field, isValid, message) {
        const formGroup = field.closest('.form-group');
        const existingError = formGroup.querySelector('.field-error');
        
        if (existingError) {
            existingError.remove();
        }
        
        field.classList.toggle('form-input--error', !isValid);
        
        if (!isValid && message) {
            const errorEl = document.createElement('div');
            errorEl.className = 'field-error';
            errorEl.textContent = message;
            formGroup.appendChild(errorEl);
        }
    }
    
    clearFieldError(field) {
        const formGroup = field.closest('.form-group');
        const existingError = formGroup.querySelector('.field-error');
        
        if (existingError) {
            existingError.remove();
        }
        
        field.classList.remove('form-input--error');
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ContactForm();
    new FormValidation();
});