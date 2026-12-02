
<x-layout>
        <div class="flex flex-col items-center text-center">
        <h1 class="title">Express Image Boards</h1>
        <h2 class="text-xl font-semibold mb-4">
                Share your images with the Express community!
        </h2>

                <section class="bg-white rounded-lg shadow p-6 max-w-xl">
                        <a class="btn text-center block bg-slate-200 text-slate-900 hover:bg-slate-300 text-xl font-semibold mb-4"
                        href="{{ route('dashboard') }}">
                                Explore Images
                        </a>

                        <a class="btn text-center block bg-slate-200 text-slate-900 hover:bg-slate-300 text-xl font-semibold mb-4"
                        href="{{ route('login') }}">
                                Login
                        </a>

                        <a class="btn text-center block bg-slate-200 text-slate-900 hover:bg-slate-300 text-xl font-semibold mb-4"
                        href="{{ route('register') }}">
                                Register
                        </a>
                </section>
        </div>
                
</x-layout>
    