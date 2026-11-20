import { apiFetch } from './api';

const usersTable = document.getElementById('users-table');

if (usersTable) {
    const errorMessage = document.getElementById('users-error');
    const previousButton = document.getElementById('previous-page');
    const nextButton = document.getElementById('next-page');
    const pageInfo = document.getElementById('page-info');

    let currentPage = 1;

    // Load all users in the database
    async function loadUsers(page = 1) {
        errorMessage.hidden = true;

        usersTable.innerHTML = `
            <tr>
                <td colspan="4">Loading users...</td>
            </tr>
        `;

        // Query the database
        try {
            const response = await apiFetch(`/api/admin/users?page=${page}`);

            // redirect to login if the user is not authenticated
            if (!response.ok) {
                if (response.status === 401) {
                    sessionStorage.removeItem('token');
                    window.location.href = '/login';
                    return;
                }

                // User not authorised
                if (response.status === 403) {
                    throw new Error('You do not have permission to view users.');
                }

                throw new Error('Failed to load users.');
            }

            const result = await response.json();

            currentPage = result.current_page;

            usersTable.innerHTML = '';

            // List each user
            result.data.forEach(user => {
                const row = document.createElement('tr');

                [user.id, user.name, user.email, user.role].forEach(value => {
                    const cell = document.createElement('td');
                    cell.textContent = value ?? '';
                    row.appendChild(cell);
                });

                usersTable.appendChild(row);
            });

            pageInfo.textContent = `Page ${result.current_page} of ${result.last_page}`;

            previousButton.disabled = !result.prev_page_url;
            nextButton.disabled = !result.next_page_url;

        } catch (error) {
            console.error(error);

            usersTable.innerHTML = '';
            errorMessage.textContent = error.message;
            errorMessage.hidden = false;
        }
    }

    // navigate the pages
    previousButton.addEventListener('click', () => {
        loadUsers(currentPage - 1);
    });

    nextButton.addEventListener('click', () => {
        loadUsers(currentPage + 1);
    });

    loadUsers();
}