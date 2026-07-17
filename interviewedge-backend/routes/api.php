<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\SessionController;
use App\Http\Controllers\QuestionController;
use App\Http\Controllers\WeakAreaController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\PlansController;
use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\ExperienceFeedbackController;
use App\Http\Controllers\ResumeController;

/*
|--------------------------------------------------------------------------
| InterviewEdge AI — API Routes (Laravel 12)
|--------------------------------------------------------------------------
*/

// ── Public Routes ────────────────────────────────────────────────────────
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

// ── Gemini API Test (open route — remove after testing) ──
Route::get('/test-gemini', function () {
    $apiKey = config('services.gemini.api_key');

    if (!$apiKey || $apiKey === 'your_key_here') {
        return response()->json(['status' => 'error', 'message' => 'GEMINI_API_KEY is not set in .env']);
    }

    $models = [
        'gemini-1.5-flash',
        'gemini-1.5-flash-latest',
        'gemini-2.0-flash',
        'gemini-2.0-flash-exp',
        'gemini-1.5-pro',
    ];

    $baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models';
    $body    = [
        'contents'         => [['parts' => [['text' => 'Reply with only the word: WORKING']]]],
        'generationConfig' => ['maxOutputTokens' => 10],
    ];

    $results  = [];
    $anyWorks = false;

    foreach ($models as $model) {
        $endpoint = "{$baseUrl}/{$model}:generateContent";

        // Try API key as query param
        try {
            $res = \Illuminate\Support\Facades\Http::timeout(10)->post("{$endpoint}?key={$apiKey}", $body);
            if ($res->successful()) {
                $text = $res->json('candidates.0.content.parts.0.text');
                $results[$model] = ['method' => 'query_param', 'ok' => true, 'response' => $text];
                $anyWorks = true;
                continue;
            }
            $queryErr = $res->status() . ': ' . substr($res->body(), 0, 100);
        } catch (\Exception $e) {
            $queryErr = $e->getMessage();
        }

        // Try Bearer token
        try {
            $res = \Illuminate\Support\Facades\Http::timeout(10)
                ->withHeaders(['Authorization' => "Bearer {$apiKey}"])
                ->post($endpoint, $body);
            if ($res->successful()) {
                $text = $res->json('candidates.0.content.parts.0.text');
                $results[$model] = ['method' => 'bearer_token', 'ok' => true, 'response' => $text];
                $anyWorks = true;
                continue;
            }
            $results[$model] = ['ok' => false, 'query_error' => $queryErr, 'bearer_error' => $res->status() . ': ' . substr($res->body(), 0, 100)];
        } catch (\Exception $e) {
            $results[$model] = ['ok' => false, 'query_error' => $queryErr, 'bearer_error' => $e->getMessage()];
        }
    }

    return response()->json([
        'key_prefix' => substr($apiKey, 0, 10) . '...',
        'any_model_works' => $anyWorks,
        'advice' => $anyWorks ? 'API key is working! AI grading should work.' : 'No model worked. Get a fresh key from https://aistudio.google.com/app/apikey',
        'models'  => $results,
    ]);
});

// ── Protected Routes ─────────────────────────────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);

    // ── Interview Flow ────────────────────────────────────────────────
    Route::post('/interview/start',       [QuestionController::class, 'startInterview']);
    Route::post('/interview/submit',      [QuestionController::class, 'submitAnswer']);
    Route::get('/interview/history',      [QuestionController::class, 'getHistory']);
    Route::get('/interview/session/{id}', [QuestionController::class, 'getSessionDetail']);

    // ── Sessions (legacy) ────────────────────────────────────────────
    Route::get('/sessions',          [SessionController::class, 'index']);
    Route::post('/sessions',         [SessionController::class, 'store']);
    Route::delete('/sessions/{id}',  [SessionController::class, 'destroy']);

    // ── Questions (legacy) ───────────────────────────────────────────
    Route::get('/sessions/{id}/questions', [QuestionController::class, 'index']);
    Route::post('/questions',              [QuestionController::class, 'store']);

    // ── Weak Area Report ─────────────────────────────────────────────
    Route::post('/weak-area-report', [WeakAreaController::class, 'generate']);

    // ── App Experience Feedback (post-interview UX feedback) ─────────
    Route::post('/feedback', [ExperienceFeedbackController::class, 'store']);

    // ── Profile ──────────────────────────────────────────────────────
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);

    // ── Resume Analyser ───────────────────────────────────────────
    Route::post('/resume/analyse', [ResumeController::class, 'analyse']);
    Route::get('/resume/history',  [ResumeController::class, 'history']);

    // ── Plans (user-facing) ──────────────────────────────────────────
    Route::get('/plans',           [PlansController::class, 'index']);
    Route::get('/plans/current',   [PlansController::class, 'current']);
    Route::get('/plans/usage',     [PlansController::class, 'usage']);
    Route::post('/plans/subscribe',[PlansController::class, 'subscribe']);

    // ── Admin Routes ─────────────────────────────────────────────────
    Route::middleware('admin')->prefix('admin')->group(function () {
        Route::get('/stats',                    [AdminController::class, 'stats']);
        Route::get('/users',                    [AdminController::class, 'users']);
        Route::patch('/users/{id}/toggle-status',[AdminController::class, 'toggleStatus']);
        Route::patch('/users/{id}/plan',         [AdminController::class, 'updatePlan']);
        Route::get('/feedback',                  [ExperienceFeedbackController::class, 'index']);
    });
});
