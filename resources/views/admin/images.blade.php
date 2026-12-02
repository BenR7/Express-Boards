
<x-layout>
    <h1 class="text-3xl font-bold mb-6">Manage Images</h1>

    <p id="images-error" class="error" hidden></p>

    <div id="admin-images" class="grid grid-cols-2 md:grid-cols-3 gap-4">
        <p>Loading images...</p>
    </div>

    <div id="images-pagination" class="flex justify-center items-center gap-4 mt-6">
        <button id="previous-page" class="btn" disabled>Previous</button>
        <span id="page-info"></span>
        <button id="next-page" class="btn" disabled>Next</button>
    </div>

    <dialog id="edit-image-dialog">
        <form id="edit-image-form" class="p-6 space-y-4">
            <h2 class="text-xl font-bold">Edit Image</h2>

            <input type="hidden" id="edit-image-id">

            <div>
                <label for="edit-image-title">Title</label>
                <input type="text" id="edit-image-title" maxlength="255" required>
            </div>

            <div>
                <label for="edit-image-description">Description</label>
                <textarea id="edit-image-description"  maxlength="2000"></textarea>
            </div>

            <div>
                <label for="edit-image-category">Category</label>
                <select id="edit-image-category" required>
                    @foreach (config('image_categories') as $category)
                        <option value="{{ $category }}">{{ $category }}</option>
                    @endforeach
                </select>
            </div>

            <p id="edit-image-error" class="error" hidden></p>

            <div class="flex gap-2">
                <button type="submit" class="btn">Save Changes</button>
                <button type="button" id="cancel-edit" class="btn">Cancel</button>
            </div>
        </form>
    </dialog>

    <script>
    window.imageCategories = @json(config('image_categories'));
    </script>
</x-layout>
