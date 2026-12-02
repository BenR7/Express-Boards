<x-layout>
    <h1 class="text-3xl font-bold mb-6">Publishing</h1>

    <!-- Upload Image -->
    <section class="bg-white rounded-lg shadow p-6 mb-10">
        <h2 class="text-xl font-semibold mb-4">Upload Image</h2>

        <p id="upload-error" class="text-red-600 mb-4" hidden></p>
        <p id="upload-success" class="text-green-600 mb-4" hidden></p>

        {{-- get the list of categories --}}
        <script>
            window.imageCategories = @json(config('image_categories'));
         </script>

        <form id="upload-form" class="space-y-4">
            <div>
                <label for="image-title" class="block font-medium mb-1">
                    Title
                </label>
                <input
                    type="text"
                    id="image-title"
                    class="input w-full"
                    maxlength="255"
                    required>
            </div>

            <div>
                <label for="image-description" class="block font-medium mb-1">
                    Description
                </label>
                <textarea
                    id="image-description"
                    class="input w-full"
                    maxlength="2000"
                    rows="3"></textarea>
            </div>

            <div>
                <label for="image-category" class="block font-medium mb-1">
                    Category
                </label>
                <select id="image-category" class="input w-full" required>
                    <option value="">Select a category</option>
                    @foreach(config('image_categories') as $category)
                        <option value="{{ $category }}">{{ $category }}</option>
                    @endforeach
                </select>
            </div>

            <div>
                <label for="image-file" class="block font-medium mb-1">
                    Image
                </label>
                <input
                    type="file"
                    id="image-file"
                    accept="image/jpeg,image/png,image/webp"
                    required>
            </div>

            <button type="submit" class="btn">
                Upload Image
            </button>
        </form>
    </section>

    <!-- My Images -->
    <section>
        <h2 class="text-xl font-semibold mb-4">My Images</h2>

        <p id="images-error" class="text-red-600 mb-4" hidden></p>

        <div id="my-images" class="grid grid-cols-2 md:grid-cols-3 gap-4">
            <p>Loading your images...</p>
        </div>
    </section>

    <!-- Edit Image Dialog -->
    <dialog id="edit-image-dialog" class="card">
        <h2 class="text-xl font-semibold mb-4">Edit Image</h2>

        <p id="edit-error" class="text-red-600 mb-4" hidden></p>

        <form id="edit-image-form" class="space-y-4">
            <input type="hidden" id="edit-image-id">

            <div>
                <label for="edit-title">Title</label>
                <input type="text" id="edit-title" class="input w-full" maxlength="255" required>
            </div>

            <div>
                <label for="edit-description">Description</label>
                <textarea id="edit-description" class="input w-full" maxlength="2000" rows="3"></textarea>
            </div>

            <div>
                <label for="edit-category">Category</label>
                <select id="edit-category" class="input w-full" required>
                    @foreach(config('image_categories') as $category)
                        <option value="{{ $category }}">{{ $category }}</option>
                    @endforeach
                </select>
            </div>

            <div class="flex gap-2">
                <button type="submit" class="btn">Save Changes</button>
                <button type="button" id="cancel-edit" class="btn">Cancel</button>
            </div>
        </form>
    </dialog>
</x-layout>