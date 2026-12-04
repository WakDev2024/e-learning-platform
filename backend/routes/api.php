<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\EnrollmentController;
use App\Http\Controllers\Api\LessonController;
use App\Http\Controllers\Api\QuizController;
use Illuminate\Support\Facades\Route;

// Public authentication & catalogue routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/courses', [CourseController::class, 'index']);
Route::get('/courses/{course}', [CourseController::class, 'show']);

// Authenticated routes
Route::middleware('auth:sanctum')->group(function (): void {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Course lessons & quizzes (authorized by CoursePolicy::accessContent)
    Route::get('/courses/{course}/lessons', [LessonController::class, 'index']);
    Route::get('/courses/{course}/quizzes', [QuizController::class, 'index']);
    Route::get('/quizzes/{quiz}', [QuizController::class, 'show']);

    // Teacher or Admin course management (authorized by CoursePolicy)
    Route::middleware('role:teacher,admin')->group(function (): void {
        Route::post('/courses', [CourseController::class, 'store']);
        Route::put('/courses/{course}', [CourseController::class, 'update']);
        Route::delete('/courses/{course}', [CourseController::class, 'destroy']);
    });

    // Teacher-owned lesson & quiz management
    Route::middleware('role:teacher')->group(function (): void {
        Route::post('/courses/{course}/lessons', [LessonController::class, 'store']);
        Route::put('/lessons/{lesson}', [LessonController::class, 'update']);
        Route::delete('/lessons/{lesson}', [LessonController::class, 'destroy']);
        Route::post('/courses/{course}/quizzes', [QuizController::class, 'store']);
    });

    // Student enrollment, progress & quiz submission
    Route::middleware('role:student')->group(function (): void {
        Route::post('/courses/{course}/enroll', [EnrollmentController::class, 'enroll']);
        Route::get('/my-courses', [EnrollmentController::class, 'myCourses']);
        Route::patch('/enrollments/{enrollment}/progress', [EnrollmentController::class, 'updateProgress']);
        Route::post('/quizzes/{quiz}/submit', [QuizController::class, 'submit']);
    });

    // Admin management endpoints
    Route::middleware('role:admin')->prefix('admin')->group(function (): void {
        Route::get('/users', [AdminController::class, 'users']);
        Route::post('/users', [AdminController::class, 'storeUser']);
        Route::put('/users/{user}', [AdminController::class, 'updateUser']);
        Route::delete('/users/{user}', [AdminController::class, 'destroyUser']);
        Route::get('/courses', [AdminController::class, 'courses']);
        Route::delete('/courses/{course}', [AdminController::class, 'destroyCourse']);
    });
});
