/**
 * CalculateHome.com - Main JavaScript
 * General site functionality and utilities
 */

// Main site functionality
document.addEventListener('DOMContentLoaded', function() {
    // Initialize mobile navigation
    initializeMobileNav();
    
    // Initialize form enhancements
    initializeFormEnhancements();
    
    // Initialize scroll effects
    initializeScrollEffects();
    
    // Initialize analytics tracking
    initializeAnalytics();
});

// Mobile Navigation
function initializeMobileNav() {
    const mobileToggle = document.querySelector('.mobile-menu-toggle');
    const navbar = document.querySelector('.navbar-nav');
    
    if (mobileToggle && navbar) {
        mobileToggle.addEventListener('click', function() {
            navbar.classList.toggle('active');
            
            // Animate hamburger menu
            const spans = mobileToggle.querySelectorAll('span');
            spans.forEach((span, index) => {
                span.style.transform = navbar.classList.contains('active') 
                    ? `rotate(${index === 1 ? 0 : index === 0 ? 45 : -45}deg) translate(${index === 0 ? 6 : index === 2 ? -6 : 0}px, ${index === 0 ? 6 : index === 2 ? -6 : 0}px)`
                    : 'none';
                span.style.opacity = navbar.classList.contains('active') && index === 1 ? '0' : '1';
            });
        });
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!mobileToggle.contains(e.target) && !navbar.contains(e.target)) {
                navbar.classList.remove('active');
                const spans = mobileToggle.querySelectorAll('span');
                spans.forEach(span => {
                    span.style.transform = 'none';
                    span.style.opacity = '1';
                });
            }
        });
    }
}

// Form Enhancements
function initializeFormEnhancements() {
    // Add number formatting to currency inputs
    const currencyInputs = document.querySelectorAll('input[type="number"]');
    currencyInputs.forEach(input => {
        // Add comma formatting on blur
        input.addEventListener('blur', function() {
            if (this.value && !isNaN(this.value)) {
                const num = parseFloat(this.value);
                if (this.dataset.currency !== 'false') {
                    // Format with commas but don't add currency symbol to maintain number input
                    this.value = num.toLocaleString('en-US', {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0
                    });
                }
            }
        });
        
        // Remove formatting on focus
        input.addEventListener('focus', function() {
            if (this.value) {
                this.value = this.value.replace(/,/g, '');
            }
        });
    });
    
    // Enhance contact forms
    const contactForms = document.querySelectorAll('form');
    contactForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            handleFormSubmission(this);
        });
    });
}

// Form submission handler
function handleFormSubmission(form) {
    const formData = new FormData(form);
    const submitButton = form.querySelector('button[type="submit"]');
    
    // Show loading state
    if (submitButton) {
        const originalText = submitButton.textContent;
        submitButton.textContent = 'Sending...';
        submitButton.disabled = true;
    }
    
    // Simulate form processing (replace with actual endpoint)
    setTimeout(() => {
        // Show success message
        showNotification('Thank you for your message! We\'ll get back to you soon.', 'success');
        
        // Reset form
        form.reset();
        
        // Restore button
        if (submitButton) {
            submitButton.textContent = originalText;
            submitButton.disabled = false;
        }
    }, 2000);
}

// Notification system
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification alert alert-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 1000;
        max-width: 400px;
        padding: 1rem;
        border-radius: 0.5rem;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        animation: slideInRight 0.3s ease-out;
    `;
    
    notification.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; font-size: 1.2rem; cursor: pointer; padding: 0; margin-left: 1rem;">&times;</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// Scroll effects
function initializeScrollEffects() {
    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        let lastScrollY = window.scrollY;
        
        window.addEventListener('scroll', () => {
            const currentScrollY = window.scrollY;
            
            if (currentScrollY > 100) {
                navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
            } else {
                navbar.style.boxShadow = 'none';
            }
            
            lastScrollY = currentScrollY;
        });
    }
    
    // Smooth scroll for anchor links
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Analytics and tracking
function initializeAnalytics() {
    // Track calculator usage
    trackCalculatorUsage();
    
    // Track form submissions
    trackFormSubmissions();
    
    // Track page views
    trackPageView();
}

function trackCalculatorUsage() {
    // Track when users interact with calculators
    const calculatorInputs = document.querySelectorAll('.calculator-inputs input');
    calculatorInputs.forEach(input => {
        input.addEventListener('change', function() {
            // Analytics event for calculator usage
            if (typeof gtag !== 'undefined') {
                gtag('event', 'calculator_interaction', {
                    'calculator_type': getCalculatorType(),
                    'field_name': this.id
                });
            }
        });
    });
}

function trackFormSubmissions() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function() {
            if (typeof gtag !== 'undefined') {
                gtag('event', 'form_submission', {
                    'form_type': this.id || 'contact_form'
                });
            }
        });
    });
}

function trackPageView() {
    if (typeof gtag !== 'undefined') {
        gtag('event', 'page_view', {
            'page_title': document.title,
            'page_location': window.location.href
        });
    }
}

function getCalculatorType() {
    const path = window.location.pathname;
    if (path.includes('cap-rate')) return 'cap_rate';
    if (path.includes('cash-flow')) return 'cash_flow';
    if (path.includes('cash-on-cash')) return 'cash_on_cash';
    if (path.includes('rental-investment')) return 'rental_investment';
    return 'unknown';
}

// Utility functions
function formatCurrency(amount, decimals = 0) {
    if (isNaN(amount) || amount === null || amount === undefined) return '$0';
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    }).format(amount);
}

function formatNumber(number, decimals = 0) {
    if (isNaN(number) || number === null || number === undefined) return '0';
    return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    }).format(number);
}

function formatPercentage(decimal, decimals = 2) {
    if (isNaN(decimal) || decimal === null || decimal === undefined) return '0.00%';
    return (decimal * 100).toFixed(decimals) + '%';
}

// Local storage utilities
function saveToLocalStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (e) {
        console.warn('Could not save to localStorage:', e);
        return false;
    }
}

function loadFromLocalStorage(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (e) {
        console.warn('Could not load from localStorage:', e);
        return null;
    }
}

// Export functions for use in other scripts
window.CalculateHome = {
    formatCurrency,
    formatNumber,
    formatPercentage,
    showNotification,
    saveToLocalStorage,
    loadFromLocalStorage
};

// Add animation styles
const animationStyles = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    
    @keyframes slideUp {
        from {
            transform: translateY(20px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
`;

// Inject animation styles
const styleSheet = document.createElement('style');
styleSheet.textContent = animationStyles;
document.head.appendChild(styleSheet);