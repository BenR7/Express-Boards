import { apiFetch } from './api';

const uploadForm = document.getElementById('upload-form');
const imagesContainer = document.getElementById('my-images');

if (uploadForm && imagesContainer) {

    const uploadError = document.getElementById('upload-error');
    const uploadSuccess = document.getElementById('upload-success');
    const imagesError = document.getElementById('images-error');

    const editDialog = document.getElementById('edit-image-dialog');
    const editForm = document.getElementById('edit-image-form');
    const editError = document.getElementById('edit-error');

    function showError(element, message) {
        element.textContent = message;
        element.hidden = false;
    }

    function validateImageData(title, description, category) {
        if (!title.trim()) {
            return 'Title is required.';
        }

        if (title.length > 255) {
            return 'Title cannot exceed 255 characters.';
        }

        if (description.length > 2000) {
            return 'Description cannot exceed 2000 characters.';
        }

        if (!category) {
            return 'Please select a category.';
        }

        const categories = window.imageCategories;
        
        if (!categories.includes(category)) {
            return 'Please select a valid category.';
        }

        return null;
    }


    function validateImage(file) {
        if (!file) {
            return 'Please select an image.';
        }

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (!allowedTypes.includes(file.type)) {
            return 'Only JPEG, PNG and WebP images are allowed.';
        }

        if (file.size > 5 * 1024 * 1024) {
            return 'Image must be smaller than 5 MB.';
        }

        return null;
    }

    async function getErrorMessage(response) {
        const result = await response.json();

        if (result.errors) {
            return Object.values(result.errors).flat().join(' ');
        }

        return result.message || 'Something went wrong.';
    }

    function handleUnauthorised(response) {
        if (response.status === 401) {
            sessionStorage.removeItem('token');
            window.location.href = '/login';
            return true;
        }

        return false;
    }

    // Load the user's images.
    async function loadImages() {
        imagesError.hidden = true;
        imagesContainer.textContent = 'Loading images...';

        try {
            const response = await apiFetch('/api/images/mine');

            if (!response.ok) {
                if (handleUnauthorised(response)) return;
                throw new Error(await getErrorMessage(response));
            }

            const result = await response.json();

            imagesContainer.innerHTML = '';

            if (result.data.length === 0) {
                imagesContainer.textContent = 'You have not uploaded any images yet.';
                return;
            }

            result.data.forEach(image => {
                imagesContainer.appendChild(createImageCard(image));
            });

        } catch (error) {
            showError(imagesError, error.message);
            imagesContainer.innerHTML = '';
        }
    }

    // Create an image card.
    function createImageCard(image) {
        const card = document.createElement('div');
        card.className = 'bg-white rounded-lg shadow overflow-hidden';

        const img = document.createElement('img');
        img.src = `/storage/${image.uri}`;
        img.alt = image.title;
        img.className = 'w-full aspect-square object-cover';

        const details = document.createElement('div');
        details.className = 'p-4';

        const title = document.createElement('h3');
        title.className = 'font-semibold';
        title.textContent = image.title;

        const description = document.createElement('p');
        description.className = 'text-sm text-slate-600 mt-1';
        description.textContent = image.description || '';

        const category = document.createElement('p');
        category.className = 'text-sm text-slate-500 mt-2';
        category.textContent = image.category;

        const buttons = document.createElement('div');
        buttons.className = 'flex gap-2 mt-4';

        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.textContent = 'Edit';
        editButton.className = 'btn';

        editButton.addEventListener('click', () => openEditDialog(image));

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.textContent = 'Delete';
        deleteButton.className = 'btn';

        deleteButton.addEventListener('click', () => deleteImage(image));

        buttons.append(editButton, deleteButton);
        details.append(title, description, category, buttons);
        card.append(img, details);

        return card;
    }

    // Upload a new image.
    uploadForm.addEventListener('submit', async event => {
    event.preventDefault();

    uploadError.hidden = true;
    uploadSuccess.hidden = true;

    // Get data from the form
    const title = document.getElementById('image-title').value.trim();
    const description = document.getElementById('image-description').value.trim();
    const category = document.getElementById('image-category').value;
    const file = document.getElementById('image-file').files[0];

    // Validate text fields
    const validationError = validateImageData(title, description, category);

    if (validationError) {
        showError(uploadError, validationError);
        return;
    }

    // Validate image file
    if (!file) {
        showError(uploadError, 'Please select an image.');
        return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
        showError(uploadError, 'Only JPEG, PNG and WebP images are allowed.');
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        showError(uploadError, 'Image must be 5 MB or smaller.');
        return;
    }

    // Create form data using validated values
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('category', category);
    formData.append('image', file);

    // Send data to the API
    try {
        const response = await apiFetch('/api/images', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            if (handleUnauthorised(response)) return;
            throw new Error(await getErrorMessage(response));
        }

        uploadForm.reset();

        uploadSuccess.textContent = 'Image uploaded successfully.';
        uploadSuccess.hidden = false;

        await loadImages();

    } catch (error) {
        showError(uploadError, error.message);
    }
    });

    // Open the edit dialog.
    function openEditDialog(image) {
        document.getElementById('edit-image-id').value = image.id;
        document.getElementById('edit-title').value = image.title;
        document.getElementById('edit-description').value = image.description || '';
        document.getElementById('edit-category').value = image.category;

        editError.hidden = true;
        editDialog.showModal();
    }

    // Save image changes.
    editForm.addEventListener('submit', async event => {
        event.preventDefault();

        editError.hidden = true;

        const id = document.getElementById('edit-image-id').value;

        const title = document.getElementById('edit-title').value.trim();
        const description = document.getElementById('edit-description').value.trim();
        const category = document.getElementById('edit-category').value;

        const validationError = validateImageData(title, description, category);

        if (validationError) {
            showError(editError, validationError);
            return;
        }

        const updatedImage = {
            title,
            description,
            category
        };

        try {
            const response = await apiFetch(`/api/images/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updatedImage)
            });

            if (!response.ok) {
                if (handleUnauthorised(response)) return;
                throw new Error(await getErrorMessage(response));
            }

            editDialog.close();
            await loadImages();

        } catch (error) {
            showError(editError, error.message);
        }
    });

    // Delete an image.
    async function deleteImage(image) {
        if (!confirm(`Are you sure you want to delete "${image.title}"?`)) {
            return;
        }

        imagesError.hidden = true;

        try {
            const response = await apiFetch(`/api/images/${image.id}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                if (handleUnauthorised(response)) return;
                throw new Error(await getErrorMessage(response));
            }

            await loadImages();

        } catch (error) {
            showError(imagesError, error.message);
        }
    }

    document.getElementById('cancel-edit').addEventListener('click', () => {
        editDialog.close();
    });

    loadImages();
}