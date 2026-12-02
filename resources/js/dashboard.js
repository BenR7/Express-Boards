
import { apiFetch } from './api';

const latestContainer = document.getElementById('latest-images');
const galleriesContainer = document.getElementById('user-galleries');

if (latestContainer && galleriesContainer) {
    const latestError = document.getElementById('latest-error');
    const galleriesError = document.getElementById('others-error');

    // Create cards for the images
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

    // load a set of the latest images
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

    // Create galleries for each user
    function createUserGallery(user) {
        const section = document.createElement('section');
        section.className = 'bg-white rounded-lg shadow overflow-hidden';

        // Clickable gallery heading
        const heading = document.createElement('button');
        heading.type = 'button';
        heading.className = 'w-full flex justify-between items-center p-4 text-left hover:bg-slate-50';

        const userInfo = document.createElement('div');

        const name = document.createElement('h3');
        name.className = 'font-semibold text-lg';
        name.textContent = user.name;

        const count = document.createElement('p');
        count.className = 'text-sm text-slate-500';
        count.textContent = `${user.images.length} image(s)`;

        userInfo.append(name, count);

        const arrow = document.createElement('span');
        arrow.textContent = '▼';
        arrow.className = 'text-slate-500';

        heading.append(userInfo, arrow);

        // Collapsible image grid
        const gallery = document.createElement('div');
        gallery.className = 'hidden grid grid-cols-2 md:grid-cols-4 gap-4 p-4 border-t';

        user.images.forEach(image => {
            gallery.appendChild(createImageCard(image));
        });

        heading.setAttribute('aria-expanded', 'false');

        heading.addEventListener('click', () => {
            const isExpanded = heading.getAttribute('aria-expanded') === 'true';

            heading.setAttribute('aria-expanded', String(!isExpanded));
            gallery.classList.toggle('hidden', isExpanded);
            arrow.textContent = isExpanded ? '▼' : '▲';
        });

        section.append(heading, gallery);

        return section;
    }

    // load the galleries
    async function loadUserGalleries() {
        const response = await apiFetch('/api/galleries');

        if (!response.ok) {
            throw new Error('Failed to load user galleries.');
        }

        const result = await response.json();

        galleriesContainer.innerHTML = '';

        if (result.data.length === 0) {
            galleriesContainer.textContent =
                'No other users have uploaded images yet.';
            return;
        }

        result.data.forEach(user => {
            galleriesContainer.appendChild(createUserGallery(user));
        });
    }

    // load each section of the dashboard
    async function loadDashboard() {
        try {
            await loadLatestImages();
        } catch (error) {
            console.error(error);
            latestError.textContent = error.message;
            latestError.hidden = false;
            latestContainer.innerHTML = '';
        }

        try {
            await loadUserGalleries();
        } catch (error) {
            console.error(error);
            galleriesError.textContent = error.message;
            galleriesError.hidden = false;
            galleriesContainer.innerHTML = '';
        }
    }

    loadDashboard();
}
