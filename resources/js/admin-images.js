
import { apiFetch } from './api';

const imagesContainer = document.getElementById('admin-images');

if (imagesContainer) {
    const errorMessage = document.getElementById('images-error');
    const previousButton = document.getElementById('previous-page');
    const nextButton = document.getElementById('next-page');
    const pageInfo = document.getElementById('page-info');

    const editDialog = document.getElementById('edit-image-dialog');
    const editForm = document.getElementById('edit-image-form');
    const editError = document.getElementById('edit-image-error');

    let currentPage = 1;

    // load the images
    async function loadImages(page = 1) {
        errorMessage.hidden = true;
        imagesContainer.innerHTML = '<p>Loading images...</p>';

        // query db for the images
        try {
            const response = await apiFetch(`/api/admin/images?page=${page}`);

            // If not authenticated return to the login screen
            if (!response.ok) {
                if (response.status === 401) {
                    sessionStorage.removeItem('token'); // remove any invalid tokens
                    window.location.href = '/login';
                    return;
                }

                if (response.status === 403) {
                    throw new Error('You do not have permission to view images.');
                }

                throw new Error('Failed to load images.');
            }

            const result = await response.json();

            if (result.data.length === 0 && page > 1) {
                loadImages(page - 1);
                return;
            }


            // Add the results to the page
            currentPage = result.current_page;
            imagesContainer.innerHTML = '';

            result.data.forEach(image => {
                const card = document.createElement('div');
                card.className = 'border rounded-lg p-3';

                const preview = document.createElement('img');
                preview.src = `/storage/${image.uri}`;
                preview.alt = image.title;
                preview.className = 'w-full h-48 object-cover rounded';

                const title = document.createElement('h2');
                title.textContent = image.title;
                title.className = 'font-bold mt-2';

                const category = document.createElement('p');
                category.textContent = image.category;

                const uploader = document.createElement('p');
                uploader.textContent = `Uploaded by: ${image.user?.name ?? 'Unknown'}`;

                const editButton = document.createElement('button');
                editButton.textContent = 'Edit';
                editButton.className = 'btn mt-2';

                editButton.addEventListener('click', () => {
                    openEditDialog(image);
                });

                const deleteButton = document.createElement('button');
                deleteButton.textContent = 'Delete';
                deleteButton.className = 'btn mt-2 ml-2';

                deleteButton.addEventListener('click', () => {
                    deleteImage(image);
                });

                card.append(
                    preview,
                    title,
                    category,
                    uploader,
                    editButton,
                    deleteButton
                );

                imagesContainer.appendChild(card);
            });

            pageInfo.textContent =
                `Page ${result.current_page} of ${result.last_page}`;

            previousButton.disabled = !result.prev_page_url;
            nextButton.disabled = !result.next_page_url;

        } catch (error) {
            console.error(error);
            imagesContainer.innerHTML = '';
            errorMessage.textContent = error.message;
            errorMessage.hidden = false;
        }
    }

    // Edit image
    // Fill the form with the current details
    function openEditDialog(image) {
        document.getElementById('edit-image-id').value = image.id;
        document.getElementById('edit-image-title').value = image.title;
        document.getElementById('edit-image-description').value =
            image.description ?? '';
        document.getElementById('edit-image-category').value = image.category;

        editError.hidden = true;
        editDialog.showModal();
    }

    // Get the new values from the form when submit is pressed
    editForm.addEventListener('submit', async event => {
        event.preventDefault();

        const id = document.getElementById('edit-image-id').value;

        const updatedImage = {
            title: document.getElementById('edit-image-title').value,
            description: document.getElementById('edit-image-description').value,
            category: document.getElementById('edit-image-category').value
        };

        // send the request to the api
        try {
            const response = await apiFetch(`/api/images/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updatedImage)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Failed to update image.');
            }

            editDialog.close();
            loadImages(currentPage);

        } catch (error) {
            editError.textContent = error.message;
            editError.hidden = false;
        }
    });

    // Delete an image
    async function deleteImage(image) {
        if (!confirm(`Are you sure you want to delete "${image.title}"?`)) {
            return;
        }

        // send the request to the api
        try {
            const response = await apiFetch(`/api/images/${image.id}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Failed to delete image.');
            }

            loadImages(currentPage);

        } catch (error) {
            errorMessage.textContent = error.message;
            errorMessage.hidden = false;
        }
    }

    document.getElementById('cancel-edit').addEventListener('click', () => {
        editDialog.close();
    });

    // More between pages
    previousButton.addEventListener('click', () => {
        loadImages(currentPage - 1);
    });

    nextButton.addEventListener('click', () => {
        loadImages(currentPage + 1);
    });

    loadImages();
}
