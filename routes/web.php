<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

// Public pages
Route::view('/login', 'auth.login')->name('login');
Route::view('/register', 'auth.register')->name('register');

// Dashboard page
Route::get('/dashboard', [DashboardController::class, 'index'])
    ->name('dashboard');

// Profile page
Route::get('/profile', function () {return view('users.profile');
    })->name('profile');

// publishing page
Route::get('/publishing', function () {return view('users.publishing');
    })->name('publishing');

// Admin pages
Route::get('/admin/dashboard', function () {
    return view('admin.dashboard');
    })->name('admin.dashboard');

Route::get('/admin/users', function () {
    return view('admin.users');
    })->name('admin.users');

Route::get('/admin/images', function () {
    return view('admin.images');
    })->name('admin.images');