
import { describe, it, expect } from 'vitest';
import { randomUUID } from 'node:crypto';

const API_URL = process.env.API_BASE_URL || 'http://127.0.0.1:8000/api';
const TEST_EMAIL = process.env.TEST_EMAIL;

async function register(data) {
    return fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
}

function validRegistration(overrides = {}) {
    return {
        name: 'Vitest User',
        email: `vitest-${randomUUID()}@example.com`,
        password: 'TestPassword123!',
        password_confirmation: 'TestPassword123!',
        ...overrides,
    };
}

describe('Registration API', () => {

    it('registers a user with valid details', async () => {
        const response = await register(validRegistration());

        expect(response.status).toBe(201);

        const result = await response.json();

        expect(result.message).toBe('Registration successful.');
        expect(result.user).toBeTruthy();
        expect(result.user.name).toBe('Vitest User');
        expect(result.user.email).toContain('vitest-');
        expect(result.token).toBeTruthy();
    });

    it('rejects an already registered email address', async () => {
        expect(TEST_EMAIL).toBeTruthy();

        const response = await register(validRegistration({
            email: TEST_EMAIL,
        }));

        expect(response.status).toBe(422);
    });

    it('rejects missing required fields', async () => {
        const response = await register({});

        expect(response.status).toBe(422);
    });

    it('rejects an invalid email address', async () => {
        const response = await register(validRegistration({
            email: 'not-an-email',
        }));

        expect(response.status).toBe(422);
    });

    it('rejects mismatched password confirmation', async () => {
        const response = await register(validRegistration({
            password_confirmation: 'DifferentPassword123!',
        }));

        expect(response.status).toBe(422);
    });

});
