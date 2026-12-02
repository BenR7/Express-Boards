import './bootstrap';

import { apiFetch } from './api';
import { updateAuthUI } from './auth';
import './admin-users';
import './admin-images';
import './dashboard';
import './publishing';
import './profile';
import './login';
import './register';
import './layout';


// Update the UI based on authentication and redirect users if they are not authorised
async function initialiseAuth() {
    const protectedPages = [
        '/dashboard',
        '/publishing',
        '/profile',
    ];

    const token = sessionStorage.getItem('token');
    const isAdminPage = window.location.pathname.startsWith('/admin');
    const isProtectedPage = protectedPages.includes(window.location.pathname);
    const requiresAuth = isAdminPage || isProtectedPage;

    // Redirect unauthorised users to login
    if (!token) {
        updateAuthUI(null);

        if (requiresAuth) {
            window.location.href = '/login';
            return;
        }

        document.body.classList.remove('auth-checking'); // reveal the page once done
        return;
    }

    try {
        const response = await apiFetch('/api/user');

        // Invalid token
        if (!response.ok) {
            sessionStorage.removeItem('token');
            updateAuthUI(null);

            if (requiresAuth) {
                window.location.href = '/login';
                return;
            }

            document.body.classList.remove('auth-checking'); // reveal the page once done
            return;
        }

        const user = await response.json();
        updateAuthUI(user);

        // redirect if the user is not admin
        if (isAdminPage && user.role !== 'admin') {
            window.location.href = '/dashboard';
            return;
        }

        document.body.classList.remove('auth-checking');
        // auth failed
    } catch (error) {
        console.error('Authentication check failed:', error); 
        updateAuthUI(null);

        if (requiresAuth) {
            window.location.href = '/login';
            return;
        }

        document.body.classList.remove('auth-checking'); // reveal the page once done
    }
}

initialiseAuth();