<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PlayerController;
use App\Http\Controllers\MatchController;
use App\Http\Controllers\AcademyController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\StandingsController;
use App\Http\Controllers\SettingsController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Public Routes (no authentication required)
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/login', function() { return response()->json(['message' => 'Login endpoint'], 200); });
Route::get('/players', [PlayerController::class, 'index']);
Route::get('/players/{id}', [PlayerController::class, 'show']);
Route::get('/matches', [MatchController::class, 'index']);
Route::get('/matches/{id}', [MatchController::class, 'show']);
Route::get('/academy/info', [AcademyController::class, 'info']);
Route::post('/academy/register', [AcademyController::class, 'register']); // Temporarily public for testing
Route::post('/contact', [MessageController::class, 'store']);

// Auth Required Routes (auth:sanctum middleware)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    
    // Club Settings
    Route::get('/admin/settings/club', [SettingsController::class, 'getClub']);
    Route::post('/admin/settings/club', [SettingsController::class, 'saveClub']);
    
    // Profile Management
    Route::get('/profile', [UserController::class, 'show']);
    Route::post('/profile/update', [UserController::class, 'update']);
    Route::put('/profile/password', [UserController::class, 'updatePassword']);
    Route::delete('/profile', [UserController::class, 'destroy']);
    
    // Parent Routes
    Route::get('/academy/my-registrations', [AcademyController::class, 'myRegistrations']);
    
    // Messages
    Route::get('/admin/messages', [MessageController::class, 'index']);
    Route::get('/admin/messages/{id}', [MessageController::class, 'show']);
    Route::post('/admin/messages/{id}/reply', [MessageController::class, 'reply']);
    Route::delete('/admin/messages/{id}', [MessageController::class, 'destroy']);
    
    // Players Management (admin only)
    Route::middleware('isAdmin')->group(function () {
        Route::post('/players', [PlayerController::class, 'store']);
        Route::put('/players/{id}', [PlayerController::class, 'update']);
        Route::post('/players/{id}', [PlayerController::class, 'update']);
        Route::delete('/players/{id}', [PlayerController::class, 'destroy']);
    });
    
    // Admin Routes with /admin/ prefix
    Route::middleware(['auth:sanctum', 'isAdmin'])->prefix('admin')->group(function () {
        // Users
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::put('/users/{id}', [UserController::class, 'updateAdmin']);
        Route::delete('/users/{id}', [UserController::class, 'destroyAdmin']);

        // Matches
        Route::get('/matches', [MatchController::class, 'index']);
        Route::post('/matches', [MatchController::class, 'store']);
        Route::put('/matches/{id}', [MatchController::class, 'update']);
        Route::delete('/matches/{id}', [MatchController::class, 'destroy']);

        // Academy
        Route::get('/academy/registrations', [AcademyController::class, 'allRegistrations']);
        Route::put('/academy/registrations/{id}/accept', [AcademyController::class, 'accept']);
        Route::put('/academy/registrations/{id}/refuse', [AcademyController::class, 'refuse']);
        Route::delete('/academy/registrations/{id}', [AcademyController::class, 'destroy']);
    });
});

// Public standings route
Route::get('/standings', [StandingsController::class, 'index']);
