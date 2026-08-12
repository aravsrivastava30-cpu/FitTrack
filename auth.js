/* ==========================================================================
   FitTrack - LocalStorage Authentication Module (auth.js)
   Handles user registration, login, session guard, and logout.
   ========================================================================== */

const USERS_STORAGE_KEY = "fittrack_users";
const CURRENT_USER_KEY = "fittrack_current_user";

/**
 * Get all registered users from LocalStorage
 * @returns {Array} Array of user objects
 */
function getUsers() {
    const usersJson = localStorage.getItem(USERS_STORAGE_KEY);
    return usersJson ? JSON.parse(usersJson) : [];
}

/**
 * Save users array to LocalStorage
 * @param {Array} users 
 */
function saveUsers(users) {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

/**
 * Get currently logged-in user
 * @returns {Object|null} User object or null
 */
function getCurrentUser() {
    const userJson = localStorage.getItem(CURRENT_USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
}

/**
 * Register a new user
 * @param {string} name 
 * @param {string} email 
 * @param {string} password 
 * @param {string} confirmPassword 
 * @returns {Object} { success: boolean, message: string }
 */
function registerUser(name, email, password, confirmPassword) {
    // 1. Basic required fields check
    if (!name || !email || !password || !confirmPassword) {
        return { success: false, message: "All fields are required." };
    }

    // 2. Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
        return { success: false, message: "Please enter a valid email address." };
    }

    // 3. Password minimum length check
    if (password.length < 6) {
        return { success: false, message: "Password must be at least 6 characters long." };
    }

    // 4. Password confirmation check
    if (password !== confirmPassword) {
        return { success: false, message: "Passwords do not match." };
    }

    const users = getUsers();

    // 5. Check duplicate email
    const existingUser = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (existingUser) {
        return { success: false, message: "An account with this email already exists." };
    }

    // Create new user object
    const newUser = {
        id: Date.now(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: password
    };

    users.push(newUser);
    saveUsers(users);

    return { success: true, message: "Account created successfully. Please log in." };
}

/**
 * Authenticate user login
 * @param {string} email 
 * @param {string} password 
 * @returns {Object} { success: boolean, message: string }
 */
function loginUser(email, password) {
    if (!email || !password) {
        return { success: false, message: "Please enter both email and password." };
    }

    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password);

    if (!user) {
        return { success: false, message: "Invalid email or password." };
    }

    // Save session (exclude password in session object for cleanliness)
    const sessionUser = {
        id: user.id,
        name: user.name,
        email: user.email
    };

    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sessionUser));
    return { success: true, message: "Login successful!" };
}

/**
 * Log out the current user and redirect to login page
 */
function logoutUser() {
    localStorage.removeItem(CURRENT_USER_KEY);
    window.location.href = "login.html";
}

/**
 * Route protection guard for dashboard (index.html)
 * Redirects to login.html if not authenticated
 */
function checkAuthentication() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = "login.html";
    }
    return user;
}

/**
 * Route guard for login & register pages
 * Redirects to index.html if user is already logged in
 */
function checkGuest() {
    const user = getCurrentUser();
    if (user) {
        window.location.href = "index.html";
    }
}
