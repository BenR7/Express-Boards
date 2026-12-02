<x-layout>
<div class="flex flex-col items-center text-center">
<h1 class="text-3xl font-bold mb-6">Admin Dashboard</h1>

<p class="block font-medium mb-1">Welcome to the administration area.</p>

<section class="bg-white rounded-lg shadow p-6 max-w-xl">

    <button type="button" class="btn">
        <a href="{{ route('admin.users') }}">Manage Users</a>
    </button>

    <button type="button" class="btn">
        <a href="{{ route('admin.images') }}">Manage Images</a>
    </button>

</section>
</div>
</x-layout>
