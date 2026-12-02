import { apiFetch } from './api';
 
document.getElementById('logout-button')?.addEventListener('click', async function () {

    try {
        await apiFetch('/api/logout', {
            method: 'POST'
        });
    } catch (error) {
        console.error('Logout request failed:', error);
    } finally {
        sessionStorage.removeItem('token');
        window.location.href = '/';
    }
});
