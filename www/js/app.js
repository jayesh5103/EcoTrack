/* 
   EcoTrack Core Application JS
   Handles shared state, localStorage database initialization, 
   Toast Notification notifications, authorization utilities, and routing guards.
*/

// API Configuration
// Hardcoded to the computer's local Wi-Fi IP for native mobile app testing
// Base URL for API calls. If config.js is loaded, it will use that for easy local network dev.
const API_BASE_URL = (window.CONFIG && window.CONFIG.API_BASE_URL ? window.CONFIG.API_BASE_URL : 'http://192.168.1.21:8080') + '/api';

// Check if user session exists (mocking real JWT login by storing basic user info)
const initMockDB = () => {
    if (!localStorage.getItem('ecotrack_users')) {
        const defaultUsers = [
            { id: 1, name: 'Naman Sharma', email: 'citizen@ecotrack.com', phone: '9876543210', role: 'citizen', password: 'password123', address: 'Ward 4, Kothrud' },
            { id: 2, name: 'Rajesh Kumar', email: 'driver@ecotrack.com', phone: '9988776655', role: 'driver', password: 'password123', license: 'DL-REG998811', vehicleId: 'V01', assignedRoute: 'R04 - Ward 4 Green Line' },
            { id: 3, name: 'Priya Desai', email: 'admin@ecotrack.com', phone: '1122334455', role: 'admin', password: 'password123', department: 'Solid Waste' }
        ];
        localStorage.setItem('ecotrack_users', JSON.stringify(defaultUsers));
    }

    if (!localStorage.getItem('ecotrack_vehicles')) {
        const vehicles = [
            { id: 'V01', plate: 'MH-12-EQ-8833', driver: 'Rajesh Kumar', ward: 'Ward 4 (Kothrud)', type: 'Compactor', status: 'Off Route', routeProgress: 0, active: true }
        ];
        localStorage.setItem('ecotrack_vehicles', JSON.stringify(vehicles));
    }
};

initMockDB();

// Global Auth Functions
const getCurrentUser = () => {
    const userStr = localStorage.getItem('ecotrack_current_user');
    return userStr ? JSON.parse(userStr) : null;
};

const checkAuth = (allowedRole) => {
    const user = getCurrentUser();
    
    // For convenience of local direct testing, if they navigate to index.html/login/register, bypass.
    // Otherwise, check if user is valid and matches role.
    if (!user) {
        window.location.href = '../pages/login.html';
        return false;
    }
    if (allowedRole && user.role !== allowedRole) {
        window.location.href = user.role === 'admin' ? '../pages/admin-dashboard.html' : 
                               user.role === 'driver' ? '../pages/driver-dashboard.html' : 
                               '../pages/citizen-dashboard.html';
        return false;
    }
    return user;
};

const logout = () => {
    localStorage.removeItem('ecotrack_current_user');
    showToast('Logged out successfully', 'info');
    setTimeout(() => {
        window.location.href = '../index.html';
    }, 800);
};

// Toast Notifications System
const showToast = (message, type = 'info') => {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        // Add to active screen or body
        const screen = document.querySelector('.device-screen') || document.body;
        screen.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'info-circle';
    if (type === 'success') icon = 'check-circle';
    if (type === 'warning') icon = 'exclamation-triangle';
    if (type === 'danger') icon = 'times-circle';

    toast.innerHTML = `<i class="fas fa-${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);

    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
};

// Common Status Utility UI
const setSystemTime = () => {
    const clockElements = document.querySelectorAll('.status-bar-time');
    const updateClock = () => {
        const now = new Date();
        let hours = now.getHours();
        let minutes = now.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // 0 should be 12
        minutes = minutes < 10 ? '0' + minutes : minutes;
        
        clockElements.forEach(el => {
            el.textContent = `${hours}:${minutes} ${ampm}`;
        });
    };
    updateClock();
    setInterval(updateClock, 30000);
};

// Execute global setup when DOM loads
document.addEventListener('DOMContentLoaded', () => {
    setSystemTime();
    
    // Add logout hook if button exists
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }

    // Handle Android Hardware Back Button
    document.addEventListener('backbutton', () => {
        if (window.location.pathname.includes('index.html') ||
            window.location.pathname.includes('dashboard.html') ||
            window.location.pathname === '/') {
            // Exit app if on home or dashboard
            navigator.app.exitApp();
        } else {
            // Otherwise go back in history
            window.history.back();
        }
    }, false);
});
