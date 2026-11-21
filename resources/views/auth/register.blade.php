<x-layout>

    <h1 class="title">Register an account</h1>

            <div class="mx-auto max-w-screen-sm card">
                
                <form id="register-form">
                    @csrf

                    <div class="mb-4">
                        <label for="name">Name</label>
                        <input type="text" name="name" id="name" value="{{ old('name') }}"
                            class="input @error('name') ring-red-500 @enderror">
                        @error('name')
                            <p class="error">{{ $message }}</p>
                        @enderror
                    </div>

                    <div class="mb-4">
                        <label for="email">Email</label>
                        <input type="email" name="email" id="email" value="{{ old('email') }}"
                            class="input @error('email') ring-red-500 @enderror">
                        @error('email')
                            <p class="error">{{ $message }}</p>
                        @enderror
                    </div>

                    <div class="mb-4">
                        <label for="password">Password</label>
                        <input type="password" name="password" id="password"
                            class="input @error('password') ring-red-500 @enderror">
                        @error('password')
                            <p class="error">{{ $message }}</p>
                        @enderror
                    </div>

                    <div class="mb-4">
                        <label for="password_confirmation">Confirm Password</label>
                        <input type="password" name="password_confirmation"
                            id="password_confirmation" class="input">
                    </div>

                    <button type="submit" class="btn">Register</button>
                </form>
                <p id="general-error" class="error" hidden></p>

            </div>
            
            <script>
            const form = document.getElementById('register-form');
            console.log('Registration JavaScript loaded');
            // Create the account
            form.addEventListener('submit', async event => {
                event.preventDefault();

                const formData = new FormData(form);

                const data = Object.fromEntries(formData.entries());

                // Pass the data to the api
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
                            Object.values(result.errors ?? {})
                                .flat()
                                .join(' ') || result.message
                        );
                    }

                    // On success assign a token and log in
                    sessionStorage.setItem('token', result.token);
                    window.location.href = '/dashboard';

                } catch (error) {
                    const errorElement = document.getElementById('general-error');
                    errorElement.textContent = error.message;
                    errorElement.hidden = false;
                }
            });
            </script>


</x-layout>