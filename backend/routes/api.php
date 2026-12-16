<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\Auth\AuthController;
use App\Http\Controllers\Api\Auth\SsoController;
use App\Http\Controllers\Api\Public\PlaceController as PublicPlaceController;
use App\Http\Controllers\Api\Solo\SoloSessionController;
use App\Http\Controllers\Api\Live\LiveSessionController;
use App\Http\Controllers\Api\Admin\PlaceController as AdminPlaceController;
use App\Http\Controllers\Api\Admin\RoomController;
use App\Http\Controllers\Api\Admin\PathGenerationController;
use App\Http\Controllers\Api\Admin\WorkController;
use App\Http\Controllers\Api\Admin\WorkDetailController;
use App\Http\Controllers\Api\Admin\EmotionController;
use App\Http\Controllers\Api\Admin\PathController;
use App\Http\Controllers\Api\Admin\SensoryItemController;
use App\Http\Controllers\Api\Admin\DeviceController;
use App\Http\Controllers\Api\Admin\AiSourceController;
use App\Http\Controllers\Api\Admin\UserController;
use App\Http\Controllers\Api\Admin\PathStepController;
use App\Http\Controllers\Api\Admin\AiLogController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\AnalyticsController;
use App\Http\Controllers\Api\Ai\NarrationController;

/*
|--------------------------------------------------------------------------
| Public API (no auth)
|--------------------------------------------------------------------------
*/
Route::get('/places/{place}/public', [PublicPlaceController::class, 'show']);

Route::prefix('solo')->group(function () {
    Route::post('/start',                     [SoloSessionController::class, 'start'])->middleware('throttle:60,1');
    Route::post('/{session}/answers',         [SoloSessionController::class, 'storeAnswers']);
    Route::get('/{session}/path',             [SoloSessionController::class, 'getPath']);
    Route::post('/{session}/step/{step}/done',[SoloSessionController::class, 'stepDone']);
    Route::post('/{session}/final',           [SoloSessionController::class, 'storeFinal']);
});

/*
|--------------------------------------------------------------------------
| Auth
|--------------------------------------------------------------------------
*/
Route::prefix('auth')->group(function () {
    Route::post('/login',   [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('/logout',  [AuthController::class, 'logout'])->middleware('auth:sanctum');
    Route::get('/me',       [AuthController::class, 'me'])->middleware('auth:sanctum');
    // Ponte SSO da BCplatform: e' esso stesso il login, non va dietro auth:sanctum.
    Route::post('/sso-consume', [SsoController::class, 'consume'])->middleware('throttle:60,1');
});

/*
|--------------------------------------------------------------------------
| Live Sessions (leader + participants, no strict auth for participants)
|--------------------------------------------------------------------------
*/
Route::prefix('live-sessions')->group(function () {
    Route::middleware(['auth:sanctum', 'role:admin|internal_guide|group_leader'])->group(function () {
        Route::get('/options',                     [LiveSessionController::class, 'options']);
        Route::post('/',                           [LiveSessionController::class, 'store']);
        Route::get('/{session}/staff',             [LiveSessionController::class, 'staff']);
        Route::get('/{session}/aggregate',         [LiveSessionController::class, 'aggregate']);
        Route::post('/{session}/start',            [LiveSessionController::class, 'start']);
        Route::post('/{session}/next-step',        [LiveSessionController::class, 'nextStep']);
        Route::post('/{session}/trigger/{trigger}',[LiveSessionController::class, 'activateTrigger']);
        Route::post('/{session}/close',            [LiveSessionController::class, 'close']);
        Route::get('/{session}/report',            [LiveSessionController::class, 'report']);
    });
    Route::post('/{code}/join', [LiveSessionController::class, 'join'])->middleware('throttle:90,1,live-join');
    Route::post('/{code}/answers', [LiveSessionController::class, 'storeAnswers'])->middleware('throttle:120,1,live-answers');
    Route::get('/{code}', [LiveSessionController::class, 'show'])->middleware('throttle:1200,1,live-show');
});

/*
|--------------------------------------------------------------------------
| Admin API
|--------------------------------------------------------------------------
*/
Route::prefix('admin')->middleware(['auth:sanctum', 'role:admin|curator'])->group(function () {
    Route::apiResource('places',       AdminPlaceController::class);
    Route::post('places/{place}/generate-paths', [PathGenerationController::class, 'generate']);
    Route::post('places/{place}/generate-language/{lang}', [PathGenerationController::class, 'generateLanguage']);
    Route::apiResource('rooms',        RoomController::class);
    Route::apiResource('works',        WorkController::class);
    Route::post('works/{work}/upload-image',          [WorkController::class, 'uploadImage']);
    Route::post('works/{work}/generate-narrations',   [WorkController::class, 'generateNarrations']);
    Route::post('works/{work}/generate-tts',          [WorkController::class, 'generateWorkTts']);
    Route::get('works/{work}/narration-status',       [WorkController::class, 'narrationStatus']);
    Route::post('works/{work}/narrations/{narration}/approve', [WorkController::class, 'approveNarration']);
    Route::put('works/{work}/narrations/{narration}',          [WorkController::class, 'updateNarration']);
    Route::apiResource('work-details', WorkDetailController::class);
    Route::apiResource('emotions',     EmotionController::class);
    Route::apiResource('paths',        PathController::class);
    Route::apiResource('sensory-items',SensoryItemController::class);
    Route::apiResource('devices',      DeviceController::class);
    Route::apiResource('ai-sources',   AiSourceController::class);
    Route::apiResource('path-steps',   PathStepController::class);
    Route::post('path-steps/reorder',  [PathStepController::class, 'reorder']);

    // Dashboard stats
    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);

    // Analytics
    Route::get('/analytics/final-words',        [AnalyticsController::class, 'finalWords']);
    Route::get('/analytics/emotion-distribution',[AnalyticsController::class, 'emotionDistribution']);
    Route::get('/analytics/session-trend',      [AnalyticsController::class, 'sessionTrend']);

    // AI Logs
    Route::get('/ai-logs',             [AiLogController::class, 'index']);
    Route::get('/ai-logs/stats',       [AiLogController::class, 'stats']);
    Route::get('/ai-logs/{aiLog}',     [AiLogController::class, 'show']);
    Route::post('/ai-logs/{aiLog}/approve', [AiLogController::class, 'approve']);
    Route::post('/ai-logs/{aiLog}/reject',  [AiLogController::class, 'reject']);
    Route::delete('/ai-logs/{aiLog}',  [AiLogController::class, 'destroy']);
});

Route::prefix('admin')->middleware(['auth:sanctum', 'role:admin'])->group(function () {
    Route::apiResource('users', UserController::class);
});

/*
|--------------------------------------------------------------------------
| Curator API
|--------------------------------------------------------------------------
*/
Route::prefix('curator')
    ->middleware(['auth:sanctum', 'role:admin|curator'])
    ->group(function () {
        Route::post('/works/{work}/approve',  [WorkController::class, 'approve']);
        Route::post('/ai-sources/{source}/approve', [AiSourceController::class, 'approve']);
    });

/*
|--------------------------------------------------------------------------
| AI endpoints
|--------------------------------------------------------------------------
*/
// Pubblici — chiamati da visitatori anonimi nel flusso solo
Route::prefix('ai')->group(function () {
    Route::post('/generate-narration',  [NarrationController::class, 'generateNarration']);
    Route::post('/generate-final-card', [NarrationController::class, 'generateFinalCard'])->middleware('throttle:20,1');
});

// Protetti — guide live e admin
Route::prefix('ai')->middleware('auth:sanctum')->group(function () {
    Route::post('/generate-live-summary',[NarrationController::class, 'generateLiveSummary']);
    Route::post('/test-prompt',          [NarrationController::class, 'testPrompt'])->middleware('role:admin|curator');
});
