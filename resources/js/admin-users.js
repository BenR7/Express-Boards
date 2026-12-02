import { apiFetch } from './api';

const usersTable = document.getElementById('users-table');

if (usersTable) {
    const errorMessage = document.getElementById('users-error');
    const previousButton = document.getElementById('previous-page');
    const nextButton = document.getElementById('next-page');
    const pageInfo = document.getElementById('page-info');

    const editDialog = document.getElementById('edit-user-dialog');
    const editForm = document.getElementById('edit-user-form');
    const editError = document.getElementById('edit-user-error');

    let currentPage = 1;

    // list all the users
    async function loadUsers(page = 1) {
        errorMessage.hidden = true;

        usersTable.innerHTML = `
            <tr><td colspan="5">Loading users...</td></tr>
        `;

        // Query the database
        try {
            const response = await apiFetch(`/api/admin/users?page=${page}`);

            // Check that the user is logged in - Send back to login if not
            if (!response.ok) {
                if (response.status === 401) {
                    sessionStorage.removeItem('token');
                    window.location.href = '/login';
                    return;
                }

                // user does not have authorisation
                if (response.status === 403) {
                    throw new Error('You do not have permission to view users.');
                }

                throw new Error('Failed to load users.');
            }

            const result = await response.json();

            // If the last user on a page was deleted, go back a page.
            if (result.data.length === 0 && page > 1) {
                loadUsers(page - 1);
                return;
            }

            currentPage = result.current_page;
            usersTable.innerHTML = '';

            // List the users
            result.data.forEach(user => {
                const row = document.createElement('tr');

                [user.id, user.name, user.email, user.role].forEach(value => {
                    const cell = document.createElement('td');
                    cell.textContent = value ?? '';
                    row.appendChild(cell);
                });

                const actionsCell = document.createElement('td');

                const editButton = document.createElement('button');
                editButton.textContent = 'Edit';
                editButton.className = 'btn';
                editButton.type = 'button';

                editButton.addEventListener('click', () => {
                    openEditDialog(user);
                });

                const deleteButton = document.createElement('button');
                deleteButton.textContent = 'Delete';
                deleteButton.className = 'btn';
                deleteButton.type = 'button';

                deleteButton.addEventListener('click', () => {
                    deleteUser(user);
                });

                actionsCell.append(editButton, deleteButton);
                row.appendChild(actionsCell);

                usersTable.appendChild(row);
            });

            pageInfo.textContent =
                `Page ${result.current_page} of ${result.last_page}`;

            previousButton.disabled = !result.prev_page_url;
            nextButton.disabled = !result.next_page_url;

        } catch (error) {
            console.error(error);

            usersTable.innerHTML = '';
            errorMessage.textContent = error.message;
            errorMessage.hidden = false;
        }
    }

    function openEditDialog(user) {
        document.getElementById('edit-user-id').value = user.id;
        document.getElementById('edit-user-name').value = user.name;
        document.getElementById('edit-user-email').value = user.email;
        document.getElementById('edit-user-role').value = user.role;

        editError.hidden = true;
        editDialog.showModal();
    }

    editForm.addEventListener('submit', async event => {
        event.preventDefault();

        const id = document.getElementById('edit-user-id').value;

        // Get the data from the form
        const updatedUser = {
            name: document.getElementById('edit-user-name').value.trim(),
            email: document.getElementById('edit-user-email').value.trim(),
            role: document.getElementById('edit-user-role').value
        };

        // Validate the data
        const validationError = validateUser(
            updatedUser.name,
            updatedUser.email,
            updatedUser.role
        );

        // Show errors to the user
        if (validationError) {
            editError.textContent = validationError;
            editError.hidden = false;
            return;
        }

        // Send data to the api
        try {
            const response = await apiFetch(`/api/admin/users/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updatedUser)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    Object.values(result.errors ?? {}).flat().join(' ')
                    || result.message
                    || 'Failed to update user.'
                    );
                }

            editDialog.close();
            loadUsers(currentPage);

        } catch (error) {
            editError.textContent = error.message;
            editError.hidden = false;
        }
    });

    async function deleteUser(user) {
        if (!confirm(`Are you sure you want to delete ${user.name}?`)) {
            return;
        }

        try {
            const response = await apiFetch(`/api/admin/users/${user.id}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Failed to delete user.');
            }

            loadUsers(currentPage);

        } catch (error) {
            errorMessage.textContent = error.message;
            errorMessage.hidden = false;
        }
    }

    document.getElementById('cancel-edit').addEventListener('click', () => {
        editDialog.close();
    });

    previousButton.addEventListener('click', () => {
        loadUsers(currentPage - 1);
    });

    nextButton.addEventListener('click', () => {
        loadUsers(currentPage + 1);
    });

    loadUsers();
}

function validateUser(name, email, role) {
    if (!name) {
        return 'Name is required.';
    }

    if (name.length > 255) {
        return 'Name cannot exceed 255 characters.';
    }

    if (!email) {
        return 'Email is required.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return 'Please enter a valid email address.';
    }

    if (email.length > 255) {
        return 'Email cannot exceed 255 characters.';
    }

    if (!['user', 'admin'].includes(role)) {
        return 'Please select a valid role.';
    }

    return null;
}