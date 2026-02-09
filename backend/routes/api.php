<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/register', [\App\Http\Controllers\AuthController::class, 'register']);
Route::post('/login', [\App\Http\Controllers\AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [\App\Http\Controllers\AuthController::class, 'logout']);
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
    Route::get('/orders', [\App\Http\Controllers\OrderController::class, 'index']);
});

Route::get('/products', [\App\Http\Controllers\ProductController::class, 'index']);
Route::get('/products/{product:slug}', [\App\Http\Controllers\ProductController::class, 'show']);

Route::get('/categories', function () {
    return \App\Http\Resources\CategoryResource::collection(\App\Models\Category::all());
});

Route::middleware(['auth:sanctum', 'admin'])->group(function () {
    Route::post('/products', [\App\Http\Controllers\ProductController::class, 'store']);
    Route::put('/products/{product}', [\App\Http\Controllers\ProductController::class, 'update']);
    Route::delete('/products/{product}', [\App\Http\Controllers\ProductController::class, 'destroy']);
    Route::post('/products/clear', [\App\Http\Controllers\ProductController::class, 'clear']);
    
    Route::get('/admin/orders', [\App\Http\Controllers\OrderController::class, 'adminIndex']);
    Route::patch('/admin/orders/{order}/status', [\App\Http\Controllers\OrderController::class, 'updateStatus']);
    Route::get('/admin/stats', [\App\Http\Controllers\OrderController::class, 'stats']);
});

Route::post('/checkout', [\App\Http\Controllers\OrderController::class, 'checkout']);
