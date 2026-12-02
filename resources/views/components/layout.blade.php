<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>{{env('APP_NAME')}}</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
</head>
<body class="auth-checking bg-slate-100 text-slate-900">
    <header class="bg-slate-800 shadow-lg">

    <nav class="flex items-center justify-center gap-16 w-fit mx-auto py-3">
    <a href="/" class="nav-link">Home</a>

    {{-- Dropdown menu --}}
    <div class="relative grid place-items-center z-50"
         x-data="{ open: false }"
         auth-only
         hidden>

        <button @click="open = !open" type="button" class="round-btn">
            <img src="{{ asset('img/menu.png') }}" alt="profile">
        </button>

        <div x-show="open" @click.outside="open = false" style="display: none;">
            <div class="bg-white shadow-lg absolute top-10 right-0 rounded-lg overflow-hidden font-light">

                <p class="username" id="username"></p>

                <a href="{{ route('admin.dashboard') }}"
                    class="block hover:bg-slate-100 pl-4 pr-8 py-2"
                    admin-only
                    hidden>
                    Admin Area
                </a>

                <a href="{{ route('profile') }}"
                    class="block hover:bg-slate-100 pl-4 pr-8 py-2">
                    My Profile
                </a>

                <a href="{{ route('publishing') }}"
                    class="block hover:bg-slate-100 pl-4 pr-8 py-2">
                    Publishing
                </a>
                
                <a href="{{ route('dashboard') }}"
                   class="block hover:bg-slate-100 pl-4 pr-8 py-2">
                    Dashboard
                </a>

                <button type="button"
                        id="logout-button"
                        class="block w-full text-left hover:bg-slate-100 pl-4 pr-8 py-2">
                    Logout
                </button>

            </div>
        </div>
    </div>

    <div class="flex items-center gap-4">
        <a href="{{ route('login') }}" class="nav-link" guest-only>Login</a>
        <a href="{{ route('register') }}" class="nav-link" guest-only>Register</a>
    </div>
</nav>

    </header>
    <main class="py-8 px-6 mx-auto w-full max-w-screen-2xl">{{ $slot }}
    </main> 
</body>

<script>
    document.getElementById('logout-button')?.addEventListener('click', async function () {

    const token = sessionStorage.getItem('token');

    try {
        await fetch('/api/logout', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });
    } catch (error) {
        console.error('Logout request failed:', error);
    } finally {
        sessionStorage.removeItem('token');
        window.location.href = '/';
    }
});
</script>
</html>