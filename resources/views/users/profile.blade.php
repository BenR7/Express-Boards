
<x-layout>

    <h1 class="text-3xl font-bold mb-6">My Profile</h1>

    <section class="bg-white rounded-lg shadow p-6 max-w-xl">
        <form id="profile-form" class="space-y-4">

            <p id="profile-error" class="error" hidden></p>
            <p id="profile-success" class="text-green-600" hidden></p>

            <div>
                <label for="profile-name" class="block font-medium mb-1">
                    Name
                </label>
                <input
                    type="text"
                    id="profile-name"
                    class="input w-full"
                    maxlength="255"
                    required
                >
            </div>

            <div>
                <label for="profile-email" class="block font-medium mb-1">
                    Email
                </label>
                <input
                    type="email"
                    id="profile-email"
                    class="input w-full"
                    maxlength="255"
                    required
                >
            </div>

            <button type="submit" class="btn">
                Save Changes
            </button>
        </form>
    </section>


<section class="bg-white rounded-lg shadow p-6 max-w-xl mt-8">
    <h2 class="text-xl font-semibold mb-4">Update Password</h2>

    <form id="password-form" class="space-y-4">

        <p id="password-error" class="error" hidden></p>
        <p id="password-success" class="text-green-600" hidden></p>

        <div>
            <label for="current-password" class="block font-medium mb-1">
                Current Password
            </label>
            <input
                type="password"
                id="current-password"
                class="input w-full"
                autocomplete="current-password"
                required
            >
        </div>

        <div>
            <label for="new-password" class="block font-medium mb-1">
                New Password
            </label>
            <input
                type="password"
                id="new-password"
                class="input w-full"
                autocomplete="new-password"
                minlength="8"
                required
            >
        </div>

        <div>
            <label for="password-confirmation" class="block font-medium mb-1">
                Confirm New Password
            </label>
            <input
                type="password"
                id="password-confirmation"
                class="input w-full"
                autocomplete="new-password"
                minlength="8"
                required
            >
        </div>

        <button type="submit" class="btn">
            Update Password
        </button>
    </form>
</section>

</x-layout>
