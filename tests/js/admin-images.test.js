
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

const TEST_EMAIL = process.env.TEST_EMAIL;
const TEST_PASSWORD = process.env.TEST_PASSWORD;

// Small PNG used for test uploads.
const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADUlEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC',
    'base64'
);

let adminToken;
let userToken;

const createdImageIds = [];

// Log in using the supplied credentials.
async function login(email, password) {
    const response = await apiRequest('/login', {
        method: 'POST',
        body: { email, password },
    });

    expect(response.status).toBe(200);

    const result = await response.json();

    expect(result.token).toBeTruthy();

    return result.token;
}

// Create an image owned by the normal test user.
async function createTestImage() {
    const form = new FormData();

    const title = `Admin test image ${Date.now()}`;

    form.append('title', title);
    form.append('description', 'Created by an automated admin test');
    form.append('category', 'Nature');
    form.append(
        'image',
        new Blob([png], { type: 'image/png' }),
        'admin-test.png'
    );

    const response = await apiRequest('/images', {
        method: 'POST',
        token: userToken,
        body: form,
        formData: true,
    });

    expect(response.status).toBe(201);

    const result = await response.json();
    const image = result.image ?? result;

    expect(image.id).toBeTruthy();

    createdImageIds.push(image.id);

    return image;
}

describe('Admin Images API', () => {
    beforeAll(async () => {
        expect(ADMIN_EMAIL).toBeTruthy();
        expect(ADMIN_PASSWORD).toBeTruthy();
        expect(TEST_EMAIL).toBeTruthy();
        expect(TEST_PASSWORD).toBeTruthy();

        adminToken = await login(ADMIN_EMAIL, ADMIN_PASSWORD);
        userToken = await login(TEST_EMAIL, TEST_PASSWORD);
    });

    // Clean up any images left behind by the tests.
    afterAll(async () => {
        for (const id of createdImageIds) {
            await apiRequest(`/images/${id}`, {
                method: 'DELETE',
                token: adminToken,
            });
        }
    });

    describe('Image Listing', () => {
        it('returns all images with uploader information', async () => {
            const image = await createTestImage();

            const response = await apiRequest('/admin/images', {
                token: adminToken,
            });

            expect(response.status).toBe(200);

            const result = await response.json();

            expect(result.data).toBeInstanceOf(Array);

            const listedImage = result.data.find(
                item => item.id === image.id
            );

            expect(listedImage).toBeTruthy();
            expect(listedImage).toHaveProperty('title');
            expect(listedImage).toHaveProperty('category');
            expect(listedImage).toHaveProperty('uri');

            expect(listedImage.user).toBeTruthy();
            expect(listedImage.user).toHaveProperty('name');
        });

        it('rejects unauthenticated requests', async () => {
            const response = await apiRequest('/admin/images');

            expect(response.status).toBe(401);
        });

        it('rejects requests from normal users', async () => {
            const response = await apiRequest('/admin/images', {
                token: userToken,
            });

            expect(response.status).toBe(403);
        });
    });

    describe('Image Editing', () => {
        it('allows an admin to edit another users image', async () => {
            const image = await createTestImage();

            const response = await apiRequest(`/images/${image.id}`, {
                method: 'PUT',
                token: adminToken,
                body: {
                    title: 'Admin Updated Image',
                    description: 'Updated by an administrator',
                    category: 'Technology',
                },
            });

            expect(response.status).toBe(200);

            // Check that the changes were saved.
            const mineResponse = await apiRequest('/images/mine', {
                token: userToken,
            });

            expect(mineResponse.status).toBe(200);

            const result = await mineResponse.json();

            const updatedImage = result.data.find(
                item => item.id === image.id
            );

            expect(updatedImage).toBeTruthy();
            expect(updatedImage.title).toBe('Admin Updated Image');
            expect(updatedImage.category).toBe('Technology');
        });
    });

    describe('Image Deletion', () => {
        it('allows an admin to delete another users image', async () => {
            const image = await createTestImage();

            const response = await apiRequest(`/images/${image.id}`, {
                method: 'DELETE',
                token: adminToken,
            });

            expect(response.status).toBe(200);

            // Confirm the image is no longer available to its owner.
            const mineResponse = await apiRequest('/images/mine', {
                token: userToken,
            });

            const result = await mineResponse.json();

            expect(
                result.data.some(item => item.id === image.id)
            ).toBe(false);
        });
    });
});
