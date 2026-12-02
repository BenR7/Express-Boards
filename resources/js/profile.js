
import { apiFetch } from './api';

const profileForm = document.getElementById('profile-form');

if (profileForm) {
    const nameInput = document.getElementById('profile-name');
    const emailInput = document.getElementById('profile-email');
    const errorMessage = document.getElementById('profile-error');
    const successMessage = document.getElementById('profile-success');

    // Error message setup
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

        // Get new data from the form
        const updatedProfile = {
            name: nameInput.value.trim(),
            email: emailInput.value.trim()
        };

        // Check that the data is valid
        const validationError = validateProfile(
            updatedProfile.name,
            updatedProfile.email
    );
        // Provide error message to the user
        if (validationError) {
            showError(validationError);
            return;
        }

        // Send data to the API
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

            // Show result message to the user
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

            // Get data from the form
            const passwordData = {
                current_password: document.getElementById('current-password').value,
                password: document.getElementById('new-password').value,
                password_confirmation: document.getElementById('password-confirmation').value
            };

            // Validate the password
            const validationError = validatePassword(
                passwordData.current_password,
                passwordData.password,
                passwordData.password_confirmation
            );

            // Show error to the user
            if (validationError) {
                passwordError.textContent = validationError;
                passwordError.hidden = false;
                return;
            }
            // Send data to the api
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

function validateProfile(name, email) {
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

    return null;
}

function validatePassword(currentPassword, password, confirmation) {
    if (!currentPassword) {
        return 'Current password is required.';
    }

    if (!password) {
        return 'New password is required.';
    }

    if (password.length < 8) {
        return 'New password must be at least 8 characters.';
    }

    if (password !== confirmation) {
        return 'Passwords do not match.';
    }

    return null;
}
