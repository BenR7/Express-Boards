import { apiFetch } from './api';

const latestContainer = document.getElementById('latest-images');
const galleriesContainer = document.getElementById('user-galleries');

if (latestContainer && galleriesContainer) {

    function createImageCard(image) {
        const card = document.createElement('div');
        card.className = 'bg-white rounded-lg shadow overflow-hidden';

        const img = document.createElement('img');
        img.src = `/storage/${image.uri}`;
        img.alt = image.title;
        img.className = 'w-full aspect-square object-cover';

        const details = document.createElement('div');
        details.className = 'p-3';

        const title = document.createElement('h3');
        title.className = 'font-semibold';
        title.textContent = image.title;

        const category = document.createElement('p');
        category.className = 'text-sm text-slate-500';
        category.textContent = image.category;

        details.append(title, category);
        card.append(img, details);

        return card;
    }

    async function loadLatestImages() {
        const response = await apiFetch('/api/images/latest');

        if (!response.ok) {
            throw new Error('Failed to load latest images.');
        }

        const result = await response.json();

        latestContainer.innerHTML = '';

        if (result.data.length === 0) {
            latestContainer.textContent = 'No images have been uploaded yet.';
            return;
        }

        result.data.forEach(image => {
            latestContainer.appendChild(createImageCard(image));
        });
    }

    async function loadUserGalleries() {
        const response = await apiFetch('/api/images/others');

        if (!response.ok) {
            throw new Error('Failed to load user galleries.');
        }

        const result = await response.json();

        galleriesContainer.innerHTML = '';

        if (result.data.length === 0) {
            galleriesContainer.textContent = 'No other users have uploaded images yet.';
            return;
        }

        // Group images by their uploader.
        const users = {};

        result.data.forEach(image => {
            const user = image.user;

            if (!user) return;

            if (!users[user.id]) {
                users[user.id] = {
                    name: user.name,
                    images: []
                };
            }

            users[user.id].images.push(image);
        });

        Object.values(users).forEach(user => {
            const section = document.createElement('section');

            const heading = document.createElement('h3');
            heading.className = 'text-lg font-semibold mb-3';
            heading.textContent = user.name;

            const gallery = document.createElement('div');
            gallery.className = 'grid grid-cols-2 md:grid-cols-4 gap-4';

            user.images.forEach(image => {
                gallery.appendChild(createImageCard(image));
            });

            section.append(heading, gallery);
            galleriesContainer.appendChild(section);
        });
    }

    async function loadDashboard() {
        try {
            await loadLatestImages();
        } catch (error) {
            console.error(error);
            latestContainer.textContent = 'Unable to load latest images.';
        }

        try {
            await loadUserGalleries();
        } catch (error) {
            console.error(error);
            galleriesContainer.textContent = 'Unable to load user galleries.';
        }
    }

    loadDashboard();
}