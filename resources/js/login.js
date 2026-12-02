
// Keep the email format clean and ensure a password is entered
function validateLogin(email, password) {
    if (!email.trim()) {
        return 'Email is required.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return 'Please enter a valid email address.';
    }

    if (!password) {
        return 'Password is required.';
    }

    return null;
}

// get the login form
const loginForm = document.getElementById('login-form');

// Set event listener
if (loginForm) {
    loginForm.addEventListener('submit', async function (event) {
        event.preventDefault();

        const errorElement = document.getElementById('general-error');
        errorElement.style.display = 'none';
        errorElement.textContent = '';

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        const validationError = validateLogin(email, password);

        // Display any errors to the user
        if (validationError) {
            errorElement.textContent = validationError;
            errorElement.style.display = 'block';
            return;
        }

        const data = { email, password };

        // Send data to API
        try {
            const response = await fetch('/api/login', {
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
                    result.message || 'Login failed. Please check your details.'
                );
            }

            // Log in if successful
            sessionStorage.setItem('token', result.token);
            window.location.href = '/dashboard';

        } catch (error) {
            errorElement.textContent = error.message;
            errorElement.style.display = 'block';
        }
    });
}