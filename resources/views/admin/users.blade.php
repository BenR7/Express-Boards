<x-layout>
    <h1 class="title text-center">Manage Users</h1>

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
                    <td colspan="5">Loading users...</td>
                </tr>
            </tbody>
        </table>

        <dialog id="edit-user-dialog" class="card">
            <h2>Edit User</h2>

            <p id="edit-user-error" class="error" hidden></p>

            <form id="edit-user-form">
                <input type="hidden" id="edit-user-id">

                <div class="mb-4">
                    <label for="edit-user-name">Name</label>
                    <input type="text" id="edit-user-name" class="input" maxlength="255" required>
                </div>

                <div class="mb-4">
                    <label for="edit-user-email">Email</label>
                    <input type="email" id="edit-user-email" class="input" maxlength="255" required>
                </div>

                <div class="mb-4">
                    <label for="edit-user-role">Role</label>
                    <select id="edit-user-role" class="input">
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>

                <div class="flex gap-2">
                    <button type="submit" class="btn">Save Changes</button>
                    <button type="button" id="cancel-edit" class="btn">Cancel</button>
                </div>
            </form>
        </dialog>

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