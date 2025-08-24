const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

// DOM Elements
let loginForm;
let usernameInput;
let passwordInput;
let loginBtn;
let loadingSpinner;
let rememberMeCheckbox;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function () {
    initializeElements();
    setupEventListeners();
    checkRememberedUser();
    showWelcomeMessage();
});

// Initialize DOM elements
function initializeElements() {
    loginForm = document.getElementById('loginForm');
    usernameInput = document.getElementById('username');
    passwordInput = document.getElementById('password');
    loginBtn = document.querySelector('.login-btn');
    loadingSpinner = document.getElementById('loadingSpinner');
    rememberMeCheckbox = document.getElementById('rememberMe');
}

// Setup all event listeners
function setupEventListeners() {
    // Form submission
    loginForm.addEventListener('submit', handleLogin);

    // Enter key on inputs
    usernameInput.addEventListener('keypress', handleEnterKey);
    passwordInput.addEventListener('keypress', handleEnterKey);

    // Input focus effects
    usernameInput.addEventListener('focus', handleInputFocus);
    passwordInput.addEventListener('focus', handleInputFocus);
    usernameInput.addEventListener('blur', handleInputBlur);
    passwordInput.addEventListener('blur', handleInputBlur);

    // Real-time validation
    usernameInput.addEventListener('input', validateInputs);
    passwordInput.addEventListener('input', validateInputs);
}

// Handle login form submission
function handleLogin(event) {
    event.preventDefault();

    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    // Clear any existing messages
    clearMessages();

    // Validate inputs
    if (!validateForm(username, password)) {
        return;
    }

    // Show loading state
    showLoadingState(true);

    // Simulate server request delay
    setTimeout(() => {
        authenticateUser(username, password);
    }, 1500);
}

// Validate form inputs
function validateForm(username, password) {
    if (!username) {
        showError('Please enter your username');
        usernameInput.focus();
        return false;
    }

    if (!password) {
        showError('Please enter your password');
        passwordInput.focus();
        return false;
    }

    if (username.length < 3) {
        showError('Username must be at least 3 characters long');
        usernameInput.focus();
        return false;
    }

    if (password.length < 6) {
        showError('Password must be at least 6 characters long');
        passwordInput.focus();
        return false;
    }

    return true;
}

// Authenticate user credentials
function authenticateUser(username, password) {
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        // Successful login
        handleSuccessfulLogin(username);
    } else {
        // Failed login
        handleFailedLogin();
    }
}

// Handle successful login
function handleSuccessfulLogin(username) {
    showLoadingState(false);
    showSuccess('Login successful! Redirecting to dashboard...');

    // Store user session
    storeUserSession(username);

    // Handle remember me
    if (rememberMeCheckbox.checked) {
        localStorage.setItem('rememberedUser', username);
    } else {
        localStorage.removeItem('rememberedUser');
    }

    // Redirect to blog dashboard after short delay
    setTimeout(() => {
        window.location.href = 'blog-dashboard.html';
    }, 2000);
}

// Handle failed login
function handleFailedLogin() {
    showLoadingState(false);
    showError('Invalid username or password. Please try again.');

    // Clear password field
    passwordInput.value = '';
    passwordInput.focus();

    // Add shake animation
    loginForm.style.animation = 'shake 0.5s ease-in-out';
    setTimeout(() => {
        loginForm.style.animation = '';
    }, 500);
}

// Store user session
function storeUserSession(username) {
    const sessionData = {
        username: username,
        loginTime: new Date().toISOString(),
        sessionId: generateSessionId()
    };

    sessionStorage.setItem('userSession', JSON.stringify(sessionData));
    localStorage.setItem('isLoggedIn', 'true');
}

// Generate unique session ID
function generateSessionId() {
    return 'session_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
}

// Show loading state
function showLoadingState(isLoading) {
    if (isLoading) {
        loginBtn.disabled = true;
        loadingSpinner.style.display = 'block';
        loginBtn.querySelector('span').textContent = 'Logging in...';
    } else {
        loginBtn.disabled = false;
        loadingSpinner.style.display = 'none';
        loginBtn.querySelector('span').textContent = '🚀 Login to Dashboard';
    }
}

// Show error message
function showError(message) {
    clearMessages();
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    loginForm.insertBefore(errorDiv, loginForm.firstChild);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.parentNode.removeChild(errorDiv);
        }
    }, 5000);
}

// Show success message
function showSuccess(message) {
    clearMessages();
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    loginForm.insertBefore(successDiv, loginForm.firstChild);
}

// Clear all messages
function clearMessages() {
    const messages = document.querySelectorAll('.error-message, .success-message');
    messages.forEach(message => {
        if (message.parentNode) {
            message.parentNode.removeChild(message);
        }
    });
}

// Handle Enter key press
function handleEnterKey(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        if (event.target === usernameInput) {
            passwordInput.focus();
        } else if (event.target === passwordInput) {
            handleLogin(event);
        }
    }
}

// Handle input focus
function handleInputFocus(event) {
    const formGroup = event.target.parentElement;
    formGroup.style.transform = 'scale(1.02)';
}

// Handle input blur
function handleInputBlur(event) {
    const formGroup = event.target.parentElement;
    formGroup.style.transform = 'scale(1)';
}

// Real-time input validation
function validateInputs() {
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    // Enable/disable login button based on input
    if (username && password) {
        loginBtn.disabled = false;
        loginBtn.style.opacity = '1';
    } else {
        loginBtn.disabled = true;
        loginBtn.style.opacity = '0.7';
    }
}

// Toggle password visibility
function togglePassword() {
    const passwordField = document.getElementById('password');
    const toggleBtn = document.querySelector('.password-toggle');

    if (passwordField.type === 'password') {
        passwordField.type = 'text';
        toggleBtn.textContent = '🙈';
    } else {
        passwordField.type = 'password';
        toggleBtn.textContent = '👁️';
    }
}

// Check for remembered user
function checkRememberedUser() {
    const rememberedUser = localStorage.getItem('rememberedUser');
    if (rememberedUser) {
        usernameInput.value = rememberedUser;
        rememberMeCheckbox.checked = true;
        passwordInput.focus();
    }
}

// Forgot password functionality
function forgotPassword() {
    alert('Password Recovery:\n\nFor demo purposes, use these credentials:\nUsername: admin\nPassword: admin123\n\nIn a real application, this would send a password reset email.');
}

// Show welcome message
function showWelcomeMessage() {
    setTimeout(() => {
        if (!localStorage.getItem('hasVisited')) {
            alert('🎉 Welcome to BlogSphere Admin Panel!\n\nDemo Credentials:\nUsername: admin\nPassword: admin123');
            localStorage.setItem('hasVisited', 'true');
        }
    }, 1000);
}

// Check if user is already logged in
function checkExistingSession() {
    if (localStorage.getItem('isLoggedIn') === 'true') {
        const userSession = sessionStorage.getItem('userSession');
        if (userSession) {
            // User is already logged in, redirect to dashboard
            window.location.href = 'blog-dashboard.html';
        }
    }
}

// Auto-fill demo credentials (for development)
function fillDemoCredentials() {
    usernameInput.value = ADMIN_CREDENTIALS.username;
    passwordInput.value = ADMIN_CREDENTIALS.password;
    validateInputs();
}

// Keyboard shortcuts
document.addEventListener('keydown', function (event) {
    // Ctrl + Shift + D to fill demo credentials
    if (event.ctrlKey && event.shiftKey && event.key === 'D') {
        event.preventDefault();
        fillDemoCredentials();
    }

    // Escape to clear form
    if (event.key === 'Escape') {
        loginForm.reset();
        clearMessages();
        usernameInput.focus();
    }
});

// Add shake animation CSS
const shakeCSS = `
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
    20%, 40%, 60%, 80% { transform: translateX(10px); }
}
`;

// Inject shake animation CSS
const styleSheet = document.createElement('style');
styleSheet.textContent = shakeCSS;
document.head.appendChild(styleSheet);

// Security: Clear sensitive data on page unload
window.addEventListener('beforeunload', function () {
    // Clear any sensitive data from memory
    usernameInput.value = '';
    passwordInput.value = '';
});

// Initialize session check
checkExistingSession();