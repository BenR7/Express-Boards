<?php

namespace App\Http\Controllers;

use App\Models\User;

class AdminApiController extends Controller
{
    public function users()
    {
        $users = User::orderBy('name')->paginate(15);

        return response()->json($users);
    }
}