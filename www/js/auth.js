/* 
   EcoTrack Authentication Controller
   Manages registration form parsing, mock credential validation, 
   session creation, and user dashboard redirection logic.
*/

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    // REAL API LOGIN FLOW
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            console.log('Login form submitted');
            showToast('Attempting to log in...', 'info');

            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;

            if (!email || !password) {
                showToast('Please fill in all fields.', 'warning');
                return;
            }

            try {
                // Perform Login via Server-Side API
                const response = await fetch(`${API_BASE_URL}/users/login`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Bypass-Tunnel-Reminder': 'true'
                    },
                    body: JSON.stringify({ email, password })
                });
                
                if (response.ok) {
                    const user = await response.json();
                    
                    // Establish session
                    localStorage.setItem('ecotrack_current_user', JSON.stringify(user));
                    showToast(`Welcome back, ${user.name}!`, 'success');

                    // Redirect based on role
                    setTimeout(() => {
                        redirectUserByRole(user.role);
                    }, 1000);
                } else if (response.status === 401) {
                    showToast('Incorrect email or password.', 'danger');
                } else {
                    showToast('Server error. Please try again.', 'danger');
                }
            } catch (err) {
                showToast('Network error while logging in.', 'danger');
            }
        });
    }

    // REAL API REGISTRATION FLOW
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const name = document.getElementById('fullName').value.trim();
            const email = document.getElementById('email').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const role = document.getElementById('role').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;

            // Form Validations
            if (!name || !email || !phone || !password || !confirmPassword) {
                showToast('Please fill in all details.', 'warning');
                return;
            }

            if (password !== confirmPassword) {
                showToast('Passwords do not match.', 'danger');
                return;
            }

            if (password.length < 6) {
                showToast('Password must be at least 6 characters.', 'warning');
                return;
            }

            try {
                // Check if email already registered
                const checkResponse = await fetch(`${API_BASE_URL}/users/${email}`, {
                    headers: { 'Bypass-Tunnel-Reminder': 'true' }
                });
                if (checkResponse.ok) {
                    showToast('Email already registered.', 'warning');
                    return;
                }

                // Prepare user payload
                const newUser = {
                    name,
                    email,
                    phone,
                    role,
                    password,
                    address: role === 'citizen' ? 'Ward 4, Kothrud' : '',
                    ward: role === 'citizen' ? 'Ward 4' : '',
                    vehicleId: role === 'driver' ? 'V01' : '',
                    assignedRoute: role === 'driver' ? 'R04 - Ward 4 Green Line' : ''
                };

                // Save to Backend Database
                const registerResponse = await fetch(`${API_BASE_URL}/users`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Bypass-Tunnel-Reminder': 'true'
                    },
                    body: JSON.stringify(newUser)
                });

                if (registerResponse.ok) {
                    const savedUser = await registerResponse.json();
                    
                    // Log in user immediately
                    localStorage.setItem('ecotrack_current_user', JSON.stringify(savedUser));
                    showToast('Registration successful! Logging you in.', 'success');

                    setTimeout(() => {
                        redirectUserByRole(role);
                    }, 1000);
                } else {
                    showToast('Failed to register. Try again.', 'danger');
                }
            } catch (err) {
                showToast('Network error while registering.', 'danger');
            }
        });
    }
});

// Navigation helper based on role
const redirectUserByRole = (role) => {
    switch (role) {
        case 'citizen':
            window.location.href = '../pages/citizen-dashboard.html';
            break;
        case 'driver':
            window.location.href = '../pages/driver-dashboard.html';
            break;
        case 'admin':
            window.location.href = '../pages/admin-dashboard.html';
            break;
        default:
            window.location.href = '../index.html';
    }
};
