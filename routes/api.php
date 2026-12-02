<?php

use App\Http\Controllers\ImageApiController;
use App\Http\Controllers\AdminApiController;
use App\Http\Controllers\ProfileApiController;
use App\Http\Controllers\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Public routes - no authentication required
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Protected routes - require authentication
Route::middleware('auth:sanctum')->group(function () {

    // Get the authenticated user
    Route::get('/user', function (Request $request) {return $request->user();});

    // Update user name and email
    Route::put('/user', [ProfileApiController::class, 'update']);

    // Update user password
    Route::put('/user/password', [ProfileApiController::class, 'updatePassword']);
    
    Route::post('/logout', [AuthController::class, 'logout']);
    
    Route::post('/images', [ImageApiController::class, 'store']);
    Route::get('/images/mine', [ImageApiController::class, 'mine']);
    Route::get('/images/others', [ImageApiController::class, 'others']);
    Route::get('/images/latest', [ImageApiController::class, 'latest']);
    Route::put('/images/{image}', [ImageApiController::class, 'update']);
    Route::delete('/images/{image}', [ImageApiController::class, 'destroy']);
    Route::get('/galleries', [ImageApiController::class, 'galleries']);
    

});

// Admin role only routes
Route::middleware(['auth:sanctum', 'admin'])
    ->prefix('admin')
    ->group(function () {
        Route::get('/users', [AdminApiController::class, 'users']);
        Route::put('/users/{user}', [AdminApiController::class, 'update']);
        Route::delete('/users/{user}', [AdminApiController::class, 'destroy']);
        Route::get('/images', [AdminApiController::class, 'images']);
    });