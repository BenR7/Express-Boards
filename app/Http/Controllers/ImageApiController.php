<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Storage;
use App\Models\Image;
use App\Models\User;

class ImageApiController extends Controller
{
    public function store(Request $request)
    {
        // validate the image data
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'category' => [
                'required',
                Rule::in(config('image_categories')),
            ],
            'image' => [
                'required',
                'image',
                'mimes:jpeg,png,webp',
                'max:5120',
            ],
        ]);

        // Store the image
        $path = $request->file('image')->store('images', 'public');

        $image = $request->user()->images()->create([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'category' => $validated['category'],
            'uri' => $path,
        ]);

        return response()->json([
            'message' => 'Image uploaded successfully.',
            'image' => [
                'id' => $image->id,
                'title' => $image->title,
                'description' => $image->description,
                'category' => $image->category,
                'uri' => $image->uri,
                'url' => Storage::disk('public')->url($image->uri),
            ],
        ], 201);
    }

    // Get the users own images
    public function mine(Request $request)
    {
        $images = $request->user()
            ->images()
            ->latest()
            ->paginate(12);

        return response()->json($images);
    }

    // Get other users images
    public function others(Request $request)
    {
        $images = Image::with('user:id,name')
            ->where('user_id', '!=', $request->user()->id)
            ->latest()
            ->paginate(12);

        return response()->json($images);
    }

    // Get the latest images
    public function latest()
    {
        $images = \App\Models\Image::latest()
            ->paginate(12);

        return response()->json($images);
    }

    public function update(Request $request, Image $image)
    {
        // Only the image owner or an admin can edit it.
        if (!$request->user()->isAdmin() &&
            !$request->user()->is($image->user)) {
            return response()->json([
                'message' => 'You do not have permission to edit this image.'
            ], 403);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'category' => [
                'required',
                Rule::in(config('image_categories')),
            ],
        ]);

        $image->update($validated);

        return response()->json([
            'message' => 'Image updated successfully.',
            'image' => $image,
        ]);
    }

    public function destroy(Request $request, Image $image)
    {
        // Only the image owner or an admin can delete it.
        if (!$request->user()->isAdmin() &&
            !$request->user()->is($image->user)) {
            return response()->json([
                'message' => 'You do not have permission to delete this image.'
            ], 403);
        }

        Storage::disk('public')->delete($image->uri);

        $image->delete();

        return response()->json([
            'message' => 'Image deleted successfully.'
        ]);
    }

    // Return all of a users images
    public function galleries(Request $request)
    {
        $users = User::query()
            ->whereKeyNot($request->user()->id) // Don't include a users own images
            ->whereHas('images') // don't include users with no images
            ->with([ // get all images
                'images' => function ($query) {
                    $query->latest();
                }
            ])
            ->withMax('images', 'created_at') // order the images
            ->orderByDesc('images_max_created_at')
            ->paginate(12);

        return response()->json($users);
    }
}