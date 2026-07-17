<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'status' => 'InterviewEdge AI Backend Running'
    ]);
});