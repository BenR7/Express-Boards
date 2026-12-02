<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use App\Models\User;
use App\Models\Image;

class AdminApiController extends Controller
{
    public function users()
    {
        $users = User::orderBy('name')->paginate(15);

        return response()->json($users);
    }

    public function update(Request $request, User $user)
    {
        // Validate data
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'role' => ['required', Rule::in(['user', 'admin'])],
        ]);

        // Prevent an administrator from removing their own admin role.
        if ($request->user()->is($user) && $validated['role'] !== 'admin') {
            return response()->json([
                'message' => 'You cannot remove your own administrator role.',
            ], 403);
        }

        // Prevent demoting the last administrator.
        if ($user->role === 'admin'
            && $validated['role'] === 'user'
            && User::where('role', 'admin')->count() <= 1) {
            return response()->json([
                'message' => 'You cannot demote the last administrator.',
            ], 422);
        }

        $user->name = $validated['name'];
        $user->email = $validated['email'];
        $user->role = $validated['role'];

        $user->save();

        return response()->json([
            'message' => 'User updated successfully.',
            'user' => $user,
        ]);
    }

    public function destroy(Request $request, User $user)
    {
        // Prevent an administrator from deleting their own account.
        if ($request->user()->is($user)) {
            return response()->json([
                'message' => 'You cannot delete your own account.',
            ], 403);
        }

        // Prevent deleting the administrator when there is only one.
        if ($user->role === 'admin'
            && User::where('role', 'admin')->count() <= 1) {
            return response()->json([
                'message' => 'You cannot delete the last administrator.',
            ], 422);
        }

        // Revoke the user's Sanctum tokens before deleting the account.
        $user->tokens()->delete();

        $user->delete();

        return response()->json([
            'message' => 'User deleted successfully.',
        ]);
    }

    // Get all images ordered by latest first
    public function images()
    {
        $images = Image::with('user:id,name')
            ->latest()
            ->paginate(12);

        return response()->json($images);
    }
}

