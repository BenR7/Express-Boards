
import { describe, it, expect, beforeAll } from 'vitest';
import { apiRequest } from './helpers/api.js';

const TEST_EMAIL = process.env.TEST_EMAIL;
const TEST_PASSWORD = process.env.TEST_PASSWORD;

// Create a small testing image
const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADUlEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC',
    'base64'
);

let token;

// Upload an image with title, description and category
function createImageForm(overrides = {}) {
    const form = new FormData();

    form.append('title', overrides.title ?? 'Vitest test image');
    form.append('description', overrides.description ?? 'Created by an automated test');
    form.append('category', overrides.category ?? 'Nature');

    if (overrides.includeImage !== false) {
        form.append(
            'image',
            new Blob([png], { type: 'image/png' }),
            'vitest-test.png'
        );
    }

    return form;
}

// Test the response
async function createTestImage() {
    const response = await apiRequest('/images', {
        method: 'POST',
        token,
        body: createImageForm(),
        formData: true,
    });

    expect(response.status).toBe(201);

    const result = await response.json();
    const image = result.image ?? result;

    expect(image.id).toBeTruthy();

    return image;
}

// Make sure a user is logged in to publish
describe('Publishing API', () => {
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
        token = result.token;

        expect(token).toBeTruthy();
    });

    // Check that the users images have returned
    describe('My Images', () => {
        it('returns the authenticated user images', async () => {
            const response = await apiRequest('/images/mine', {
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

        // Reject is user is not authenticated
        it('rejects unauthenticated requests', async () => {
            const response = await apiRequest('/images/mine');

            expect(response.status).toBe(401);
        });
    });

    // Test valid image upload
    describe('Image Upload', () => {
        it('uploads a valid image', async () => {
            const image = await createTestImage();

            expect(image.title).toBe('Vitest test image');
            expect(image.category).toBe('Nature');
            expect(image.uri).toBeTruthy();

            // Clean up the uploaded image.
            const deleteResponse = await apiRequest(`/images/${image.id}`, {
                method: 'DELETE',
                token,
            });

            expect(deleteResponse.status).toBe(200);
        });

        it('rejects an upload without an image file', async () => {
            const response = await apiRequest('/images', {
                method: 'POST',
                token,
                body: createImageForm({ includeImage: false }),
                formData: true,
            });

            expect(response.status).toBe(422);
        });

        it('rejects unauthenticated uploads', async () => {
            const response = await apiRequest('/images', {
                method: 'POST',
                body: createImageForm(),
                formData: true,
            });

            expect(response.status).toBe(401);
        });
    });

    describe('Image Editing', () => {
        it('updates an existing image', async () => {
            const image = await createTestImage();

            const response = await apiRequest(`/images/${image.id}`, {
                method: 'PUT',
                token,
                body: {
                    title: 'Updated Vitest image',
                    description: 'Updated by an automated test',
                    category: 'Technology',
                },
            });

            expect(response.status).toBe(200);

            // Confirm the changes were saved.
            const mineResponse = await apiRequest('/images/mine', {
                token,
            });

            const result = await mineResponse.json();
            const updatedImage = result.data.find(item => item.id === image.id);

            expect(updatedImage.title).toBe('Updated Vitest image');
            expect(updatedImage.category).toBe('Technology');

            // Clean up.
            const deleteResponse = await apiRequest(`/images/${image.id}`, {
                method: 'DELETE',
                token,
            });

            expect(deleteResponse.status).toBe(200);
        });
    });

    describe('Image Deletion', () => {
        it('deletes an existing image', async () => {
            const image = await createTestImage();

            const response = await apiRequest(`/images/${image.id}`, {
                method: 'DELETE',
                token,
            });

            expect(response.status).toBe(200);

            // Confirm the image is no longer in the user's list.
            const mineResponse = await apiRequest('/images/mine', {
                token,
            });

            const result = await mineResponse.json();

            expect(
                result.data.some(item => item.id === image.id)
            ).toBe(false);
        });
    });
});
