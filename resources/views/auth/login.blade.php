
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

</x-layout>
