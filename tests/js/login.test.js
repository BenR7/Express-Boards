
import { describe, it, expect } from 'vitest';

const API_URL = process.env.API_BASE_URL || 'http://127.0.0.1:8000/api';
const TEST_EMAIL = process.env.TEST_EMAIL;
const TEST_PASSWORD = process.env.TEST_PASSWORD;

describe('Login API', () => {

    it('logs in with valid credentials', async () => {
        expect(TEST_EMAIL).toBeTruthy();
        expect(TEST_PASSWORD).toBeTruthy();

        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: TEST_EMAIL,
                password: TEST_PASSWORD,
            }),
        });

        expect(response.status).toBe(200);

        const result = await response.json();

        expect(result.token).toBeTruthy();
        expect(typeof result.token).toBe('string');
    });

    it('rejects incorrect credentials', async () => {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: TEST_EMAIL,
                password: 'DefinitelyWrongPassword123!',
            }),
        });

        expect([401, 422]).toContain(response.status);
    });

    it('rejects missing credentials', async () => {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({}),
        });

        expect(response.status).toBe(422);
    });

});
