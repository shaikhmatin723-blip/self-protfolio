// Wait for DOM to be fully loaded before running JavaScript
document.addEventListener('DOMContentLoaded', function() {
    
    // ========================================
    // SMOOTH SCROLLING FOR NAVIGATION LINKS
    // ========================================
    
    // Get all navigation links that point to sections on the page
    const navLinks = document.querySelectorAll('a[href^="#"]');
    
    // Add click event listener to each navigation link
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // Prevent default anchor link behavior (instant jump)
            e.preventDefault();
            
            // Get the target section ID from the href attribute
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            // Only scroll if the target section exists
            if (targetSection) {
                // Smooth scroll to the target section
                // behavior: 'smooth' creates the smooth scrolling effect
                // block: 'start' aligns the section to the top of the viewport
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    
    // ========================================
    // CONTACT FORM VALIDATION AND SUBMISSION
    // ========================================
    
    // Get the contact form element
    const contactForm = document.querySelector('#contact form');
    
    // Add submit event listener to the form
    contactForm.addEventListener('submit', function(e) {
        // Prevent default form submission (page reload)
        e.preventDefault();
        
        // Validate the form before submitting
        if (validateForm()) {
            // If validation passes, submit the form via fetch API
            submitForm();
        }
    });
    
    
    // ========================================
    // FORM VALIDATION FUNCTION
    // ========================================
    
    function validateForm() {
        // Get all form input elements
        const name = document.getElementById('name');
        const email = document.getElementById('email');
        const subject = document.getElementById('subject');
        const message = document.getElementById('message');
        
        // Flag to track if form is valid
        let isValid = true;
        
        // Clear any existing error styles before validation
        clearErrorStyles();
        
        // Validate name field
        if (name.value.trim() === '') {
            showError(name, 'Name is required');
            isValid = false;
        } else if (name.value.trim().length < 2) {
            showError(name, 'Name must be at least 2 characters');
            isValid = false;
        }
        
        // Validate email field
        if (email.value.trim() === '') {
            showError(email, 'Email is required');
            isValid = false;
        } else if (!isValidEmail(email.value.trim())) {
            showError(email, 'Please enter a valid email address');
            isValid = false;
        }
        
        // Validate subject field
        if (subject.value.trim() === '') {
            showError(subject, 'Subject is required');
            isValid = false;
        } else if (subject.value.trim().length < 5) {
            showError(subject, 'Subject must be at least 5 characters');
            isValid = false;
        }
        
        // Validate message field
        if (message.value.trim() === '') {
            showError(message, 'Message is required');
            isValid = false;
        } else if (message.value.trim().length < 10) {
            showError(message, 'Message must be at least 10 characters');
            isValid = false;
        }
        
        return isValid;
    }
    
    
    // ========================================
    // EMAIL VALIDATION HELPER FUNCTION
    // ========================================
    
    function isValidEmail(email) {
        // Regular expression pattern for basic email validation
        // Checks for: characters@characters.characters format
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailPattern.test(email);
    }
    
    
    // ========================================
    // ERROR DISPLAY FUNCTIONS
    // ========================================
    
    function showError(input, message) {
        // Add error styling to the input field
        input.style.borderColor = '#e74c3c';
        input.style.backgroundColor = '#fdf2f2';
        
        // Check if error message already exists to avoid duplicates
        const existingError = input.parentNode.querySelector('.error-message');
        if (!existingError) {
            // Create error message element
            const errorElement = document.createElement('span');
            errorElement.className = 'error-message';
            errorElement.textContent = message;
            errorElement.style.color = '#e74c3c';
            errorElement.style.fontSize = '0.9rem';
            errorElement.style.marginTop = '0.25rem';
            errorElement.style.display = 'block';
            
            // Insert error message after the input field
            input.parentNode.appendChild(errorElement);
        }
    }
    
    function clearErrorStyles() {
        // Get all form inputs
        const inputs = contactForm.querySelectorAll('input, textarea');
        
        // Remove error styling from each input
        inputs.forEach(input => {
            input.style.borderColor = '#e0e0e0';
            input.style.backgroundColor = 'white';
        });
        
        // Remove all existing error messages
        const errorMessages = contactForm.querySelectorAll('.error-message');
        errorMessages.forEach(error => error.remove());
    }
    
    
    // ========================================
    // ENHANCED FORM SUBMISSION WITH FETCH API
    // ========================================
    
    async function submitForm() {
        // Get form data
        const formData = new FormData(contactForm);
        
        // Convert FormData to regular object for JSON submission
        const formObject = {};
        formData.forEach((value, key) => {
            formObject[key] = value.trim(); // Trim whitespace
        });
        
        // Get the submit button to show loading state
        const submitButton = contactForm.querySelector('button[type="submit"]');
        const originalButtonText = submitButton.textContent;
        
        try {
            // Show loading state on button
            setButtonLoadingState(submitButton, true);
            
            console.log('📤 Sending form data to API:', formObject);
            
            // Send POST request to Express API
            const response = await fetch('/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                // Convert form data to JSON string
                body: JSON.stringify(formObject)
            });
            
            console.log('📡 API Response Status:', response.status);
            
            // Parse JSON response (works for both success and error)
            const result = await response.json();
            console.log('📥 API Response Data:', result);
            
            // Check if request was successful (status 200-299)
            if (response.ok) {
                // Handle successful submission
                handleSuccessResponse(result);
                
                // Reset the form after successful submission
                contactForm.reset();
                
            } else {
                // Handle API error responses (400, 500, etc.)
                handleErrorResponse(result, response.status);
            }
            
        } catch (error) {
            // Handle network errors, JSON parsing errors, etc.
            console.error('❌ Form submission error:', error);
            handleNetworkError(error);
            
        } finally {
            // Always restore button to original state
            setButtonLoadingState(submitButton, false, originalButtonText);
        }
    }
    
    
    // ========================================
    // RESPONSE HANDLING FUNCTIONS
    // ========================================
    
    function handleSuccessResponse(result) {
        console.log('✅ Form submitted successfully:', result);
        
        // Show success message to user
        showSuccessMessage(
            result.message || 'Thank you! Your message has been sent successfully.'
        );
        
        // Optional: Show additional success details
        if (result.data) {
            console.log('📊 Submission details:', {
                id: result.data.id,
                timestamp: result.data.timestamp,
                name: result.data.name
            });
        }
        
        // Optional: Track successful submission (analytics)
        trackFormSubmission('success');
    }
    
    function handleErrorResponse(result, statusCode) {
        console.error(`❌ API Error (${statusCode}):`, result);
        
        let errorMessage = 'Sorry, there was an error sending your message.';
        
        // Handle different types of API errors
        switch (statusCode) {
            case 400: // Bad Request - Validation errors
                if (result.errors && Array.isArray(result.errors)) {
                    // Handle validation errors from Mongoose
                    errorMessage = 'Please fix the following errors:\n• ' + result.errors.join('\n• ');
                } else if (result.message) {
                    errorMessage = result.message;
                } else {
                    errorMessage = 'Please check your form data and try again.';
                }
                break;
                
            case 429: // Too Many Requests
                errorMessage = 'Too many requests. Please wait a moment and try again.';
                break;
                
            case 500: // Internal Server Error
                errorMessage = 'Server error. Please try again later or contact support.';
                break;
                
            default:
                errorMessage = result.message || `Server error (${statusCode}). Please try again.`;
        }
        
        showErrorMessage(errorMessage);
        trackFormSubmission('error', statusCode);
    }
    
    function handleNetworkError(error) {
        let errorMessage = 'Network error. Please check your connection and try again.';
        
        // Handle specific network error types
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            errorMessage = 'Unable to connect to server. Please check your internet connection.';
        } else if (error.name === 'AbortError') {
            errorMessage = 'Request timed out. Please try again.';
        } else if (error.message.includes('JSON')) {
            errorMessage = 'Server response error. Please try again or contact support.';
        }
        
        showErrorMessage(errorMessage);
        trackFormSubmission('network_error');
    }
    
    
    // ========================================
    // BUTTON STATE MANAGEMENT
    // ========================================
    
    function setButtonLoadingState(button, isLoading, originalText = 'Send Message') {
        if (isLoading) {
            button.textContent = 'Sending...';
            button.disabled = true;
            button.style.backgroundColor = '#95a5a6';
            button.style.cursor = 'not-allowed';
            
            // Add loading spinner (optional)
            button.innerHTML = '⏳ Sending...';
        } else {
            button.textContent = originalText;
            button.disabled = false;
            button.style.backgroundColor = '#3498db';
            button.style.cursor = 'pointer';
        }
    }
    
    
    // ========================================
    // ENHANCED MESSAGE DISPLAY FUNCTIONS
    // ========================================
    
    function showSuccessMessage(message) {
        // Remove any existing messages
        removeStatusMessages();
        
        // Create success message element
        const successDiv = document.createElement('div');
        successDiv.className = 'status-message success-message';
        successDiv.innerHTML = `
            <div style="display: flex; align-items: center; gap: 0.5rem;">
                <span style="font-size: 1.2rem;">✅</span>
                <span>${message}</span>
            </div>
        `;
        
        // Style the success message
        successDiv.style.cssText = `
            background-color: #d4edda;
            color: #155724;
            padding: 1rem;
            border-radius: 8px;
            border: 1px solid #c3e6cb;
            margin-bottom: 1.5rem;
            text-align: left;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            animation: slideIn 0.3s ease-out;
        `;
        
        // Insert message at the top of the contact section
        const contactSection = document.getElementById('contact');
        contactSection.insertBefore(successDiv, contactSection.firstChild);
        
        // Scroll to message
        successDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // Auto-remove message after 7 seconds
        setTimeout(() => {
            if (successDiv.parentNode) {
                successDiv.style.animation = 'slideOut 0.3s ease-in';
                setTimeout(() => successDiv.remove(), 300);
            }
        }, 7000);
    }
    
    function showErrorMessage(message) {
        // Remove any existing messages
        removeStatusMessages();
        
        // Create error message element
        const errorDiv = document.createElement('div');
        errorDiv.className = 'status-message error-message';
        errorDiv.innerHTML = `
            <div style="display: flex; align-items: flex-start; gap: 0.5rem;">
                <span style="font-size: 1.2rem; margin-top: 0.1rem;">❌</span>
                <div>
                    <strong>Error:</strong><br>
                    ${message.replace(/\n/g, '<br>')}
                </div>
            </div>
        `;
        
        // Style the error message
        errorDiv.style.cssText = `
            background-color: #f8d7da;
            color: #721c24;
            padding: 1rem;
            border-radius: 8px;
            border: 1px solid #f5c6cb;
            margin-bottom: 1.5rem;
            text-align: left;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            animation: slideIn 0.3s ease-out;
        `;
        
        // Insert message at the top of the contact section
        const contactSection = document.getElementById('contact');
        contactSection.insertBefore(errorDiv, contactSection.firstChild);
        
        // Scroll to message
        errorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // Auto-remove message after 10 seconds (longer for errors)
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.style.animation = 'slideOut 0.3s ease-in';
                setTimeout(() => errorDiv.remove(), 300);
            }
        }, 10000);
    }
    
    function removeStatusMessages() {
        // Remove any existing status messages
        const existingMessages = document.querySelectorAll('.status-message');
        existingMessages.forEach(message => message.remove());
    }
    
    
    // ========================================
    // ANALYTICS AND TRACKING (OPTIONAL)
    // ========================================
    
    function trackFormSubmission(status, errorCode = null) {
        // Log for debugging
        console.log(`📊 Form submission tracked: ${status}`, errorCode ? `(${errorCode})` : '');
        
        // Here you could integrate with analytics services like:
        // Google Analytics, Mixpanel, etc.
        
        // Example Google Analytics tracking (if you have GA setup):
        /*
        if (typeof gtag !== 'undefined') {
            gtag('event', 'form_submit', {
                'event_category': 'contact',
                'event_label': status,
                'value': errorCode || 0
            });
        }
        */
    }
    
    
    // ========================================
    // API TESTING FUNCTIONS (DEVELOPMENT ONLY)
    // ========================================
    
    // Function to test API connection (call from browser console)
    window.testAPI = async function() {
        try {
            console.log('🧪 Testing API connection...');
            
            const response = await fetch('/api/projects', {
                method: 'GET',
                headers: {
                    'Accept': 'application/json'
                }
            });
            
            const result = await response.json();
            console.log('✅ API Test Result:', result);
            
            return result;
        } catch (error) {
            console.error('❌ API Test Failed:', error);
            return null;
        }
    };
    
    // Function to test contact form submission (call from browser console)
    window.testContactForm = async function() {
        const testData = {
            name: 'Test User',
            email: 'test@example.com',
            subject: 'Test Subject',
            message: 'This is a test message from the browser console.'
        };
        
        try {
            console.log('🧪 Testing contact form submission...');
            
            const response = await fetch('/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(testData)
            });
            
            const result = await response.json();
            console.log('✅ Contact Form Test Result:', result);
            
            return result;
        } catch (error) {
            console.error('❌ Contact Form Test Failed:', error);
            return null;
        }
    };
    
    
    // ========================================
    // SUCCESS/ERROR MESSAGE FUNCTIONS
    // ========================================
    
    function showSuccessMessage(message) {
        // Remove any existing messages
        removeStatusMessages();
        
        // Create success message element
        const successDiv = document.createElement('div');
        successDiv.className = 'status-message success-message';
        successDiv.textContent = message;
        
        // Style the success message
        successDiv.style.cssText = `
            background-color: #d4edda;
            color: #155724;
            padding: 1rem;
            border-radius: 4px;
            border: 1px solid #c3e6cb;
            margin-bottom: 1rem;
            text-align: center;
        `;
        
        // Insert message at the top of the contact section
        const contactSection = document.getElementById('contact');
        contactSection.insertBefore(successDiv, contactSection.firstChild);
        
        // Auto-remove message after 5 seconds
        setTimeout(() => {
            successDiv.remove();
        }, 5000);
    }
    
    function showErrorMessage(message) {
        // Remove any existing messages
        removeStatusMessages();
        
        // Create error message element
        const errorDiv = document.createElement('div');
        errorDiv.className = 'status-message error-message';
        errorDiv.textContent = message;
        
        // Style the error message
        errorDiv.style.cssText = `
            background-color: #f8d7da;
            color: #721c24;
            padding: 1rem;
            border-radius: 4px;
            border: 1px solid #f5c6cb;
            margin-bottom: 1rem;
            text-align: center;
        `;
        
        // Insert message at the top of the contact section
        const contactSection = document.getElementById('contact');
        contactSection.insertBefore(errorDiv, contactSection.firstChild);
        
        // Auto-remove message after 5 seconds
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }
    
    function removeStatusMessages() {
        // Remove any existing status messages
        const existingMessages = document.querySelectorAll('.status-message');
        existingMessages.forEach(message => message.remove());
    }
    
    
    // ========================================
    // ADDITIONAL ENHANCEMENTS
    // ========================================
    
    // Add real-time validation feedback as user types
    const formInputs = contactForm.querySelectorAll('input, textarea');
    
    formInputs.forEach(input => {
        // Add input event listener for real-time validation
        input.addEventListener('input', function() {
            // Clear error styling when user starts typing
            if (this.style.borderColor === 'rgb(231, 76, 60)') { // #e74c3c in rgb
                this.style.borderColor = '#e0e0e0';
                this.style.backgroundColor = 'white';
                
                // Remove error message if it exists
                const errorMessage = this.parentNode.querySelector('.error-message');
                if (errorMessage) {
                    errorMessage.remove();
                }
            }
        });
    });
    
    
    // ========================================
    // DARK MODE TOGGLE FUNCTIONALITY
    // ========================================
    
    // Get the theme toggle button
    const themeToggle = document.getElementById('theme-toggle');
    
    // Check for saved theme preference or default to DARK mode
    const currentTheme = localStorage.getItem('theme') || 'dark';
    
    // Apply the saved theme on page load
    if (currentTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
    
    // Theme toggle functionality
    themeToggle.addEventListener('click', function() {
        // Toggle dark mode class on body
        document.body.classList.toggle('dark-mode');
        
        // Save theme preference to localStorage
        const isDarkMode = document.body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
        
        // Add a little animation feedback
        themeToggle.style.transform = 'scale(0.95)';
        setTimeout(() => {
            themeToggle.style.transform = 'scale(1)';
        }, 150);
        
        // Log theme change for debugging
        console.log(`🎨 Theme changed to: ${isDarkMode ? 'Dark' : 'Light'} mode`);
    });
    
    // Add keyboard support for accessibility
    themeToggle.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            themeToggle.click();
        }
    });
    
    
    // ========================================
    // SCROLL ANIMATIONS
    // ========================================
    
    // Function to check if element is in viewport
    function isInViewport(element) {
        const rect = element.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    }
    
    // Function to check if element is partially in viewport
    function isPartiallyInViewport(element) {
        const rect = element.getBoundingClientRect();
        const windowHeight = window.innerHeight || document.documentElement.clientHeight;
        const windowWidth = window.innerWidth || document.documentElement.clientWidth;
        
        return (
            rect.bottom >= 0 &&
            rect.right >= 0 &&
            rect.top <= windowHeight &&
            rect.left <= windowWidth
        );
    }
    
    // Add scroll animation classes to elements
    function addScrollAnimations() {
        // Add animation classes to different sections
        const aboutSection = document.getElementById('about');
        const projectsSection = document.getElementById('projects');
        const skillsSection = document.getElementById('skills');
        const contactSection = document.getElementById('contact');
        
        if (aboutSection) aboutSection.classList.add('animate-on-scroll');
        if (projectsSection) projectsSection.classList.add('animate-on-scroll');
        if (skillsSection) skillsSection.classList.add('animate-on-scroll');
        if (contactSection) contactSection.classList.add('animate-on-scroll');
        
        // Add staggered animations to project cards
        const projectCards = document.querySelectorAll('.project');
        projectCards.forEach((card, index) => {
            card.classList.add('animate-scale');
            card.style.animationDelay = `${index * 0.2}s`;
        });
        
        // Add staggered animations to skill articles
        const skillArticles = document.querySelectorAll('#skills article');
        skillArticles.forEach((article, index) => {
            article.classList.add('animate-left');
            article.style.animationDelay = `${index * 0.1}s`;
        });
    }
    
    // Handle scroll animations
    function handleScrollAnimations() {
        const animatedElements = document.querySelectorAll('.animate-on-scroll, .animate-left, .animate-right, .animate-scale');
        
        animatedElements.forEach(element => {
            if (isPartiallyInViewport(element)) {
                element.classList.add('animate-in');
            }
        });
    }
    
    // Initialize scroll animations
    addScrollAnimations();
    
    // Handle scroll events for animations
    let scrollTimeout;
    window.addEventListener('scroll', function() {
        // Throttle scroll events for better performance
        if (scrollTimeout) {
            clearTimeout(scrollTimeout);
        }
        
        scrollTimeout = setTimeout(() => {
            handleScrollAnimations();
        }, 10);
    });
    
    // Trigger animations on page load
    setTimeout(handleScrollAnimations, 100);
    
    
    // ========================================
    // TYPING ANIMATION FOR HERO SECTION
    // ========================================
    
    function addTypingAnimation() {
        const heroTitle = document.querySelector('#hero h1');
        if (!heroTitle) return;
        
        const originalText = heroTitle.textContent;
        heroTitle.textContent = '';
        heroTitle.style.borderRight = '2px solid white';
        heroTitle.style.animation = 'blink 1s infinite';
        
        let i = 0;
        const typeWriter = () => {
            if (i < originalText.length) {
                heroTitle.textContent += originalText.charAt(i);
                i++;
                setTimeout(typeWriter, 100);
            } else {
                // Remove cursor after typing is complete
                setTimeout(() => {
                    heroTitle.style.borderRight = 'none';
                    heroTitle.style.animation = 'none';
                }, 1000);
            }
        };
        
        // Start typing animation after a delay
        setTimeout(typeWriter, 1000);
    }
    
    // Add typing animation (optional - uncomment to enable)
    // addTypingAnimation();
    
    
    // ========================================
    // FLOATING ANIMATION FOR HERO BUTTON
    // ========================================
    
    function addFloatingAnimation() {
        const heroButton = document.querySelector('#hero a');
        if (heroButton) {
            // Add floating animation after initial animations
            setTimeout(() => {
                heroButton.style.animation = 'float 3s ease-in-out infinite';
            }, 2000);
        }
    }
    
    addFloatingAnimation();
    
    
    // ========================================
    // ENHANCED NAVIGATION ACTIVE STATE
    // ========================================
    
    // Highlight active navigation link based on scroll position
    window.addEventListener('scroll', function() {
        // Get all sections with IDs
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('header nav a[href^="#"]');
        
        // Find which section is currently in view
        let currentSection = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 150; // Offset for header height
            const sectionHeight = section.offsetHeight;
            
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSection = section.getAttribute('id');
            }
        });
        
        // Update active navigation link with animation
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) {
                link.classList.add('active');
            }
        });
    });
    
    
    // ========================================
    // PARALLAX EFFECT FOR HERO SECTION
    // ========================================
    
    function addParallaxEffect() {
        const hero = document.getElementById('hero');
        if (!hero) return;
        
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const rate = scrolled * -0.5;
            
            if (scrolled < hero.offsetHeight) {
                hero.style.transform = `translateY(${rate}px)`;
            }
        });
    }
    
    // Add parallax effect (optional - uncomment to enable)
    // addParallaxEffect();
    
    
    // ========================================
    // LOADING ANIMATIONS
    // ========================================
    
    // Add loading animation to page
    function addPageLoadAnimation() {
        document.body.style.opacity = '0';
        document.body.style.transition = 'opacity 0.5s ease-in-out';
        
        window.addEventListener('load', () => {
            document.body.style.opacity = '1';
        });
    }
    
    addPageLoadAnimation();
    
    
    // ========================================
    // INTERSECTION OBSERVER FOR BETTER PERFORMANCE
    // ========================================
    
    // Use Intersection Observer for better scroll animation performance
    if ('IntersectionObserver' in window) {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                    // Stop observing once animated
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);
        
        // Observe all animation elements
        setTimeout(() => {
            const elementsToAnimate = document.querySelectorAll('.animate-on-scroll, .animate-left, .animate-right, .animate-scale');
            elementsToAnimate.forEach(el => observer.observe(el));
        }, 100);
    }
    
    
    // ========================================
    // NAVIGATION ACTIVE STATE (BONUS FEATURE)
    // ========================================
    
    // Highlight active navigation link based on scroll position
    window.addEventListener('scroll', function() {
        // Get all sections with IDs
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('header nav a[href^="#"]');
        
        // Find which section is currently in view
        let currentSection = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100; // Offset for header height
            const sectionHeight = section.offsetHeight;
            
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSection = section.getAttribute('id');
            }
        });
        
        // Update active navigation link
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) {
                link.classList.add('active');
            }
        });
    });
    
    
    // Log that JavaScript has loaded successfully
    console.log('Portfolio JavaScript loaded successfully!');
});


// ========================================
// UTILITY FUNCTIONS (AVAILABLE GLOBALLY)
// ========================================

// Function to scroll to top of page (can be called from anywhere)
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Function to validate individual field (can be reused)
function validateField(fieldId) {
    const field = document.getElementById(fieldId);
    if (!field) return false;
    
    const value = field.value.trim();
    
    switch(fieldId) {
        case 'name':
            return value.length >= 2;
        case 'email':
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        case 'subject':
            return value.length >= 5;
        case 'message':
            return value.length >= 10;
        default:
            return value.length > 0;
    }
}