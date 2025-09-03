<?php

use App\Http\Controllers\api\AuthController;
use App\Http\Controllers\api\PasienController;
use App\Http\Controllers\api\HospitalController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('home');
});
Route::get('/login', [AuthController::class, 'index']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/dashboard', [AuthController::class, 'adminHome'])->name('dashboard');

Route::prefix('api')->middleware('adminonly')->group(function(){
    Route::get('pasien', [PasienController::class, 'index']);
    Route::post('pasien', [PasienController::class, 'store']);
    Route::put('pasien/{id}', [PasienController::class, 'update']);
    Route::delete('pasien/{id}', [PasienController::class, 'destroy']);
});
Route::get('api/hospitals', [HospitalController::class, 'index']);