
import {
    describe,
    it,
    expect,
    beforeAll,
    afterAll
} from 'vitest';

import { apiRequest } from './helpers/api.js';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

let adminToken;
let adminUser;
let regularUserToken;

const createdUserIds = new Set();

let testUserCounter = 0;

// Log in as the administrator.
async function login(email, password) {
    const response = await apiRequest('/login', {
        method: 'POST',
        body: { email, password },
    });

    expect(response.status).toBe(200);

    const result = await response.json();

    expect(result.token).toBeTruthy();

    return result;
}

// Register a temporary normal user.
async function createTestUser() {
    testUserCounter++;

    const email =
        `admin-test-${Date.now()}-${testUserCounter}@example.com`;

    const response = await apiRequest('/register', {
        method: 'POST',
        body: {
            name: `Admin Test User ${testUserCounter}`,
            email,
            password: 'TestPassword123!',
            password_confirmation: 'TestPassword123!',
        },
    });

    expect(response.status).toBe(201);

    const result = await response.json();

    expect(result.user.id).toBeTruthy();

    createdUserIds.add(result.user.id);

    return result;
}

describe('Admin Users API', () => {
    beforeAll(async () => {
        expect(ADMIN_EMAIL).toBeTruthy();
        expect(ADMIN_PASSWORD).toBeTruthy();

        const result = await login(ADMIN_EMAIL, ADMIN_PASSWORD);

        adminToken = result.token;
        adminUser = result.user;

        expect(adminUser.id).toBeTruthy();

        // Create a normal user for permission testing.
        const regularUser = await createTestUser();
        regularUserToken = regularUser.token;
    });

    // Remove temporary users after the tests.
    afterAll(async () => {
        for (const id of createdUserIds) {
            await apiRequest(`/admin/users/${id}`, {
                method: 'DELETE',
                token: adminToken,
            });
        }
    });

    describe('User Listing', () => {
        it('returns paginated users when authenticated as admin', async () => {
            const response = await apiRequest('/admin/users', {
                token: adminToken,
            });

            expect(response.status).toBe(200);

            const result = await response.json();

            expect(result.data).toBeInstanceOf(Array);
            expect(result.current_page).toBeTruthy();
            expect(result.last_page).toBeTruthy();

            result.data.forEach(user => {
                expect(user).toHaveProperty('id');
                expect(user).toHaveProperty('name');
                expect(user).toHaveProperty('email');
                expect(user).toHaveProperty('role');
            });
        });

        it('rejects unauthenticated requests', async () => {
            const response = await apiRequest('/admin/users');

            expect(response.status).toBe(401);
        });

        it('rejects requests from normal users', async () => {
            const response = await apiRequest('/admin/users', {
                token: regularUserToken,
            });

            expect(response.status).toBe(403);
        });
    });

    describe('User Editing', () => {
        it('allows an admin to update another user', async () => {
            const user = await createTestUser();

            const response = await apiRequest(`/admin/users/${user.user.id}`, {
                method: 'PUT',
                token: adminToken,
                body: {
                    name: 'Updated Test User',
                    email: `updated-${user.user.email}`,
                    role: 'admin',
                },
            });

            expect(response.status).toBe(200);

            const result = await response.json();

            expect(result.user.name).toBe('Updated Test User');
            expect(result.user.email).toBe(`updated-${user.user.email}`);
            expect(result.user.role).toBe('admin');
        });

        it('rejects an admin attempting to demote themselves', async () => {
            const response = await apiRequest(`/admin/users/${adminUser.id}`, {
                method: 'PUT',
                token: adminToken,
                body: {
                    name: adminUser.name,
                    email: adminUser.email,
                    role: 'user',
                },
            });

            expect(response.status).toBe(403);
        });
    });

    describe('User Deletion', () => {
        it('allows an admin to delete another user', async () => {
            const user = await createTestUser();

            const response = await apiRequest(`/admin/users/${user.user.id}`, {
                method: 'DELETE',
                token: adminToken,
            });

            expect(response.status).toBe(200);

            createdUserIds.delete(user.user.id);

            // Confirm the user no longer appears in the database.
            const listingResponse = await apiRequest('/admin/users', {
                token: adminToken,
            });

            const result = await listingResponse.json();

            expect(
                result.data.some(item => item.id === user.user.id)
            ).toBe(false);
        });

        it('rejects an admin attempting to delete themselves', async () => {
            const response = await apiRequest(`/admin/users/${adminUser.id}`, {
                method: 'DELETE',
                token: adminToken,
            });

            expect(response.status).toBe(403);
        });
    });
});
