
import { describe, it, expect } from 'vitest';

const BASE_URL = process.env.API_BASE_URL
    ? process.env.API_BASE_URL.replace('/api', '')
    : 'http://127.0.0.1:8000';

describe('Blade View Rendering', () => {

    const views = [
        {
            name: 'Home',
            url: '/',
            content: 'Home',
        },
        {
            name: 'Login',
            url: '/login',
            content: 'Login',
        },
        {
            name: 'Register',
            url: '/register',
            content: 'Register',
        },
        {
            name: 'Dashboard',
            url: '/dashboard',
            content: 'Latest Images',
        },
        {
            name: 'Publishing',
            url: '/publishing',
            content: 'Upload Image',
        },
        {
            name: 'Profile',
            url: '/profile',
            content: 'My Profile',
        },
        {
            name: 'Admin Dashboard',
            url: '/admin/dashboard',
            content: 'Admin Dashboard',
        },
        {
            name: 'Admin Users',
            url: '/admin/users',
            content: 'Manage Users',
        },
        {
            name: 'Admin Images',
            url: '/admin/images',
            content: 'Manage Images',
        },
    ];

    it.each(views)(
        'renders the $name view',
        async (view) => {
            const response = await fetch(`${BASE_URL}${view.url}`);

            expect(response.status).toBe(200);

            const html = await response.text();

            expect(html).toContain('<html');
            expect(html).toContain(view.content);
        }
    );

});
