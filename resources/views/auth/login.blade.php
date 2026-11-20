
<x-layout>
    <h1 class="title">Welcome back</h1>

    <div class="mx-auto max-w-screen-sm card">
        <form id="login-form">

            <div class="mb-4">
                <label for="email">Email</label>
                <input
                    type="email"
                    name="email"
                    id="email"
                    class="input"
                    required
                >
            </div>

            <div class="mb-4">
                <label for="password">Password</label>
                <input
                    type="password"
                    name="password"
                    id="password"
                    class="input"
                    required
                >
            </div>

            <button type="submit" class="btn">Login</button>
        </form>

        <p id="general-error" class="error" style="display: none;"></p>
    </div>

    <script>
        document.getElementById('login-form').addEventListener('submit', async function (event) {
            event.preventDefault();

            const errorElement = document.getElementById('general-error');
            errorElement.style.display = 'none';
            errorElement.textContent = '';

            const formData = new FormData(this);

            const data = {
                email: formData.get('email'),
                password: formData.get('password')
            };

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

                sessionStorage.setItem('token', result.token);

                window.location.href = '/dashboard';

            } catch (error) {
                errorElement.textContent = error.message;
                errorElement.style.display = 'block';
            }
        });
    </script>
</x-layout>
