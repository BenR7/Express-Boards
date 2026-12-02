
import { apiFetch } from './api';

const profileForm = document.getElementById('profile-form');

if (profileForm) {
    const nameInput = document.getElementById('profile-name');
    const emailInput = document.getElementById('profile-email');
    const errorMessage = document.getElementById('profile-error');
    const successMessage = document.getElementById('profile-success');

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.hidden = false;
    }

    async function getErrorMessage(response) {
        const result = await response.json();

        if (result.errors) {
            return Object.values(result.errors).flat().join(' ');
        }

        return result.message || 'Something went wrong.';
    }

    // Fill the form with the current values in the database
    async function loadProfile() {
        try {
            const response = await apiFetch('/api/user');

            if (response.status === 401) {
                sessionStorage.removeItem('token');
                window.location.href = '/login';
                return;
            }

            if (!response.ok) {
                throw new Error('Unable to load profile.');
            }

            const user = await response.json();

            nameInput.value = user.name;
            emailInput.value = user.email;

        } catch (error) {
            showError(error.message);
        }
    }

    profileForm.addEventListener('submit', async event => {
        event.preventDefault();

        errorMessage.hidden = true;
        successMessage.hidden = true;

        const updatedProfile = {
            name: nameInput.value,
            email: emailInput.value
        };

        try {
            const response = await apiFetch('/api/user', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updatedProfile)
            });

            if (response.status === 401) {
                sessionStorage.removeItem('token');
                window.location.href = '/login';
                return;
            }

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            const result = await response.json();

            successMessage.textContent = result.message;
            successMessage.hidden = false;

        } catch (error) {
            showError(error.message);
        }
    });


    // Password change
    const passwordForm = document.getElementById('password-form');

    if (passwordForm) {
        const passwordError = document.getElementById('password-error');
        const passwordSuccess = document.getElementById('password-success');

        passwordForm.addEventListener('submit', async event => {
            event.preventDefault();

            passwordError.hidden = true;
            passwordSuccess.hidden = true;

            const passwordData = {
                current_password: document.getElementById('current-password').value,
                password: document.getElementById('new-password').value,
                password_confirmation: document.getElementById('password-confirmation').value
            };

            try {
                const response = await apiFetch('/api/user/password', {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(passwordData)
                });

                if (response.status === 401) {
                    sessionStorage.removeItem('token');
                    window.location.href = '/login';
                    return;
                }

                if (!response.ok) {
                    throw new Error(await getErrorMessage(response));
                }

                const result = await response.json();

                passwordForm.reset();
                passwordSuccess.textContent = result.message;
                passwordSuccess.hidden = false;

            } catch (error) {
                passwordError.textContent = error.message;
                passwordError.hidden = false;
            }
        });
    }


    loadProfile();
}
