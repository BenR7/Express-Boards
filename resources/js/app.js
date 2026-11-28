import './bootstrap';

import { apiFetch } from './api';
import { updateAuthUI } from './auth';
import './admin-users';
import './dashboard';
import './publishing';
import './profile';

// Update the UI based on authentication 
async function initialiseAuth() {
    const token = sessionStorage.getItem('token');

    if (!token) {
        updateAuthUI(null);
        return;
    }

    try {
        const response = await apiFetch('/api/user');

        if (!response.ok) {
            sessionStorage.removeItem('token');
            updateAuthUI(null);
            return;
        }

        const user = await response.json();

        updateAuthUI(user);

    } catch (error) {
        console.error('Authentication check failed:', error);
        updateAuthUI(null);
    }
}

initialiseAuth();