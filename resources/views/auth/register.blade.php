<x-layout>

    <h1 class="title">Register an account</h1>

            <div class="mx-auto max-w-screen-sm card">
                
                <form id="register-form">

                    <div class="mb-4">
                        <label for="name">Name</label>
                        <input type="text" name="name" id="name" value="{{ old('name') }}"
                            class="input @error('name') ring-red-500 @enderror" maxlength="255" required>
                        @error('name')
                            <p class="error">{{ $message }}</p>
                        @enderror
                    </div>

                    <div class="mb-4">
                        <label for="email">Email</label>
                        <input type="email" name="email" id="email" value="{{ old('email') }}"
                            class="input @error('email') ring-red-500 @enderror" maxlength="255" required>
                        @error('email')
                            <p class="error">{{ $message }}</p>
                        @enderror
                    </div>

                    <div class="mb-4">
                        <label for="password">Password</label>
                        <input type="password" name="password" id="password"
                            class="input @error('password') ring-red-500 @enderror" required>
                        @error('password')
                            <p class="error">{{ $message }}</p>
                        @enderror
                    </div>

                    <div class="mb-4">
                        <label for="password_confirmation">Confirm Password</label>
                        <input type="password" name="password_confirmation"
                            id="password_confirmation" class="input" required>
                    </div>

                    <button type="submit" class="btn">Register</button>
                </form>
                <p id="general-error" class="error" hidden></p>

            </div>

</x-layout>