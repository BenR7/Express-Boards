
import { describe, it, expect, beforeAll } from 'vitest';
import { apiRequest } from './helpers/api.js';

const TEST_EMAIL = process.env.TEST_EMAIL;
const TEST_PASSWORD = process.env.TEST_PASSWORD;

let token;
// Login
describe('Dashboard API', () => {
    beforeAll(async () => {
        expect(TEST_EMAIL).toBeTruthy();
        expect(TEST_PASSWORD).toBeTruthy();

        const response = await apiRequest('/login', {
            method: 'POST',
            body: {
                email: TEST_EMAIL,
                password: TEST_PASSWORD,
            },
        });

        expect(response.status).toBe(200);

        const result = await response.json();
        expect(result.token).toBeTruthy();

        token = result.token;
    });

    // The view should have the latest images displayed
    describe('Latest Images', () => {
        it('returns the latest images when authenticated', async () => {
            const response = await apiRequest('/images/latest', {
                token,
            });

            expect(response.status).toBe(200);

            const result = await response.json();

            expect(result.data).toBeInstanceOf(Array);

            result.data.forEach(image => {
                expect(image).toHaveProperty('id');
                expect(image).toHaveProperty('title');
                expect(image).toHaveProperty('category');
                expect(image).toHaveProperty('uri');
            });
        });

        // Unauthenticated users should be denied

        it('rejects unauthenticated requests', async () => {
            const response = await apiRequest('/images/latest');

            expect(response.status).toBe(401);
        });
    });

    // Test returning user galleries. will still succeed for users with no images
    describe('User Galleries', () => {
        it('returns user galleries when authenticated', async () => {
            const response = await apiRequest('/galleries', {
                token,
            });

            expect(response.status).toBe(200);

            const result = await response.json();

            expect(result.data).toBeInstanceOf(Array);

            result.data.forEach(user => {
                expect(user).toHaveProperty('id');
                expect(user).toHaveProperty('name');
                expect(user.images).toBeInstanceOf(Array);
            });
        });

        it('rejects unauthenticated requests', async () => {
            const response = await apiRequest('/galleries');

            expect(response.status).toBe(401);
        });
    });
});
