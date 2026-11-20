<x-layout>
    <h1>Manage Users</h1>

    <div class="mx-auto max-w-screen-sm card">
        <p id="users-error" class="error" hidden></p>

        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                </tr>
            </thead>

            <tbody id="users-table">
                <tr>
                    <td colspan="4">Loading users...</td>
                </tr>
            </tbody>
        </table>

        <div class="flex items-center justify-between mt-4">
            <button id="previous-page" class="btn" type="button" disabled>
                Previous
            </button>

            <span id="page-info">Page 1</span>

            <button id="next-page" class="btn" type="button" disabled>
                Next
            </button>
        </div>
    </div>
</x-layout>