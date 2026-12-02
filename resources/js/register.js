// Get the form from the view
const registerForm = document.getElementById('register-form');

if (registerForm) {
    // Add event listener
    registerForm.addEventListener('submit', async event => {
        event.preventDefault();

        // Hide the error message for later
        const errorElement = document.getElementById('general-error');
        errorElement.hidden = true;
        errorElement.textContent = '';

        // Get the values from the fields
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmation = document.getElementById('password_confirmation').value;

        // Check that the data is valid
        const validationError = validateRegistration(
            name, email, password, confirmation
        );

        // Show any errors to the user
        if (validationError) {
            errorElement.textContent = validationError;
            errorElement.hidden = false;
            return;
        }

        const data = {
            name,
            email,
            password,
            password_confirmation: confirmation
        };

        // Send the data to the api
        try {
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    Object.values(result.errors ?? {}).flat().join(' ')
                    || result.message
                );
            }
            
            sessionStorage.setItem('token', result.token);
            window.location.href = '/dashboard';

        } catch (error) {
            errorElement.textContent = error.message;
            errorElement.hidden = false;
        }
    });

    
}

function validateRegistration(name, email, password, confirmation) {
                if (!name.trim()) {
                    return 'Name is required.';
                }

                if (name.length > 255) {
                    return 'Name cannot exceed 255 characters.';
                }

                if (!email.trim()) {
                    return 'Email is required.';
                }

                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                    return 'Please enter a valid email address.';
                }

                if (email.length > 255) {
                    return 'Email cannot exceed 255 characters.';
                }

                if (!password) {
                    return 'Password is required.';
                }

                if (password !== confirmation) {
                    return 'Passwords do not match.';
                }

                return null;
            }