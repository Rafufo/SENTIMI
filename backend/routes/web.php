<?php

use Illuminate\Support\Facades\Route;

Route::get('/up', fn() => response()->json(['status' => 'ok', 'app' => config('app.name')]));
