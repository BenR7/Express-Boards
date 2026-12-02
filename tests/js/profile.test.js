
import { describe, it, expect, beforeAll } from 'vitest';
import { apiRequest } from './helpers/api.js';

const TEST_EMAIL = process.env.TEST_EMAIL;
const TEST_PASSWORD = process.env.TEST_PASSWORD;

let token;
let originalUser;

// Log in the test user
describe('Profile API', () => {
    beforeAll(async () => {
        expect(TEST_EMAIL).toBeTruthy();
        expect(TEST_PASSWORD).toBeTruthy();

        const loginResponse = await apiRequest('/login', {
            method: 'POST',
            body: {
                email: TEST_EMAIL,
                password: TEST_PASSWORD,
            },
        });

        expect(loginResponse.status).toBe(200);

        const loginResult = await loginResponse.json();
        token = loginResult.token;

        expect(token).toBeTruthy();

        const profileResponse = await apiRequest('/user', {
            token,
        });

        expect(profileResponse.status).toBe(200);

        originalUser = await profileResponse.json();
    });

    // Access the users profile for testing
    describe('Retrieve Profile', () => {
        it('returns the authenticated user profile', async () => {
            const response = await apiRequest('/user', {
                token,
            });

            expect(response.status).toBe(200);

            const user = await response.json();

            expect(user).toHaveProperty('id');
            expect(user).toHaveProperty('name');
            expect(user).toHaveProperty('email');
            expect(user.email).toBe(TEST_EMAIL);
        });

        // Non authenticated user should be rejected
        it('rejects unauthenticated requests', async () => {
            const response = await apiRequest('/user');

            expect(response.status).toBe(401);
        });
    });

    // Test updating the profile
    describe('Update Profile', () => {
        it('updates the user profile', async () => {
            const response = await apiRequest('/user', {
                method: 'PUT',
                token,
                body: {
                    name: 'Vitest Updated User',
                    email: originalUser.email,
                },
            });

            expect(response.status).toBe(200);

            const result = await response.json();

            expect(result.user.name).toBe('Vitest Updated User');

            // Restore the original name.
            const restoreResponse = await apiRequest('/user', {
                method: 'PUT',
                token,
                body: {
                    name: originalUser.name,
                    email: originalUser.email,
                },
            });

            expect(restoreResponse.status).toBe(200);
        });

        // An proper email format must be used
        it('rejects an invalid email address', async () => {
            const response = await apiRequest('/user', {
                method: 'PUT',
                token,
                body: {
                    name: originalUser.name,
                    email: 'not-an-email',
                },
            });

            expect(response.status).toBe(422);
        });

        // User must be authenticated
        it('rejects unauthenticated profile updates', async () => {
            const response = await apiRequest('/user', {
                method: 'PUT',
                body: {
                    name: 'Unauthorised User',
                    email: originalUser.email,
                },
            });

            expect(response.status).toBe(401);
        });
    });

    // Test updating the password
    describe('Update Password', () => {

        // Wrong original password
        it('rejects an incorrect current password', async () => {
            const response = await apiRequest('/user/password', {
                method: 'PUT',
                token,
                body: {
                    current_password: 'DefinitelyWrongPassword123!',
                    password: 'NewTestPassword123!',
                    password_confirmation: 'NewTestPassword123!',
                },
            });

            expect(response.status).toBe(422);
        });

        it('rejects mismatched password confirmation', async () => {
            const response = await apiRequest('/user/password', {
                method: 'PUT',
                token,
                body: {
                    current_password: TEST_PASSWORD,
                    password: 'NewTestPassword123!',
                    password_confirmation: 'DifferentPassword123!',
                },
            });

            expect(response.status).toBe(422);
        });

        it('updates the password successfully', async () => {
            const temporaryPassword = 'TemporaryTestPassword123!';

            const response = await apiRequest('/user/password', {
                method: 'PUT',
                token,
                body: {
                    current_password: TEST_PASSWORD,
                    password: temporaryPassword,
                    password_confirmation: temporaryPassword,
                },
            });

            expect(response.status).toBe(200);

            // Restore the original password.
            const restoreResponse = await apiRequest('/user/password', {
                method: 'PUT',
                token,
                body: {
                    current_password: temporaryPassword,
                    password: TEST_PASSWORD,
                    password_confirmation: TEST_PASSWORD,
                },
            });

            expect(restoreResponse.status).toBe(200);
        });

        // Unauhtorised users rejected
        it('rejects unauthenticated password updates', async () => {
            const response = await apiRequest('/user/password', {
                method: 'PUT',
                body: {
                    current_password: TEST_PASSWORD,
                    password: 'NewTestPassword123!',
                    password_confirmation: 'NewTestPassword123!',
                },
            });

            expect(response.status).toBe(401);
        });
    });
});
