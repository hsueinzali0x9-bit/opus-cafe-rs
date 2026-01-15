<?php

use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\POSController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\PurchaseController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\SupplierController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome');
})->name('home');

Route::get('reservations/create', [ReservationController::class, 'create'])->name('reservations.create');
Route::post('reservations', [ReservationController::class, 'store'])->name('reservations.store');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::resource('categories', CategoryController::class);
    Route::resource('products', ProductController::class);
    Route::resource('ingredients', \App\Http\Controllers\IngredientController::class);
    Route::resource('modifiers', \App\Http\Controllers\ModifierController::class);
    Route::resource('customers', CustomerController::class);
    Route::resource('suppliers', SupplierController::class);
    Route::resource('reservations', ReservationController::class)->except(['create', 'store']);

    Route::get('pos', [POSController::class, 'index'])->name('pos.index');
    Route::post('pos', [POSController::class, 'store'])->name('pos.store');

    Route::get('kds', [\App\Http\Controllers\KDSController::class, 'index'])->name('kds.index');
    Route::post('kds/clear', [\App\Http\Controllers\KDSController::class, 'clearAll'])->name('kds.clear');
    Route::patch('kds/{order}/status', [\App\Http\Controllers\KDSController::class, 'updateStatus'])->name('kds.update-status');

    Route::resource('orders', OrderController::class)->only(['index', 'show']);
    Route::resource('purchases', PurchaseController::class)->only(['index', 'create', 'store', 'show']);
    Route::get('reports', [\App\Http\Controllers\ReportsController::class, 'index'])->name('reports.index');

    Route::post('waste', [\App\Http\Controllers\WasteController::class, 'store'])->name('waste.store');
});

require __DIR__.'/settings.php';
