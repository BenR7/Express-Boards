

<x-layout>
    <h1 class="text-3xl font-bold mb-6">Dashboard</h1>

    <section class="mb-10">
        <h2 class="text-xl font-semibold mb-4">Latest Images</h2>

        <p id="latest-error" class="error" hidden></p>

        <div id="latest-images"
             class="grid grid-cols-2 md:grid-cols-3 gap-4">
            <p>Loading latest images...</p>
        </div>
    </section>

    <section>
        <h2 class="text-xl font-semibold mb-4">User Galleries</h2>

        <p id="others-error" class="error" hidden></p>

        <div id="user-galleries" class="space-y-8">
            <p>Loading user galleries...</p>
        </div>
    </section>
</x-layout>

