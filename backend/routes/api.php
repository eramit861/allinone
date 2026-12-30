<?php

use App\Http\Controllers\Api\V1\Admin\CatalogueController;
use App\Http\Controllers\Api\V1\Admin\LeadAdminController;
use App\Http\Controllers\Api\V1\Admin\QuestionnaireAdminController;
use App\Http\Controllers\Api\V1\Admin\SocietyAdminController;
use App\Http\Controllers\Api\V1\Admin\UserAdminController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CustomerAuthController;
use App\Http\Controllers\Api\V1\EstimateController;
use App\Http\Controllers\Api\V1\LeadController;
use App\Http\Controllers\Api\V1\PublicCatalogueController;
use App\Http\Controllers\Api\V1\PublicQuestionnaireController;
use App\Http\Controllers\Api\V1\SocietyController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/catalogue', [PublicCatalogueController::class, 'index']);
    Route::get('/questionnaires/{serviceSlug}', [PublicQuestionnaireController::class, 'show']);
    Route::get('/societies', [SocietyController::class, 'index'])->middleware('throttle:60,1');
    Route::post('/estimates/preview', [EstimateController::class, 'preview'])->middleware('throttle:30,1');
    Route::post('/leads', [LeadController::class, 'store'])->middleware('throttle:10,1');
    Route::post('/leads/{lead}/verify', [CustomerAuthController::class, 'verifyLead'])->middleware('throttle:10,1');
    Route::post('/leads/{lead}/resend-verification', [CustomerAuthController::class, 'resendLead'])->middleware('throttle:5,1');

    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('/auth/customer/login', [CustomerAuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('/auth/register', [CustomerAuthController::class, 'register'])->middleware('throttle:8,1');
    Route::post('/auth/verify', [CustomerAuthController::class, 'verifyAccount'])->middleware('throttle:10,1');
    Route::post('/auth/forgot-password', [CustomerAuthController::class, 'forgotPassword'])->middleware('throttle:5,1');
    Route::post('/auth/set-password', [CustomerAuthController::class, 'setPassword'])->middleware('throttle:8,1');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        Route::middleware('role:customer')->group(function () {
            Route::get('/me/leads', [CustomerAuthController::class, 'leads']);
            Route::get('/me/leads/{lead}', [CustomerAuthController::class, 'lead']);
        });

        Route::middleware('role:admin')->prefix('admin')->group(function () {
            Route::get('/catalogue', [CatalogueController::class, 'index']);
            Route::patch('/catalogue/tasks/{task}', [CatalogueController::class, 'updateTask']);
            Route::post('/catalogue/tasks/bulk', [CatalogueController::class, 'bulkUpdate']);
            Route::post('/catalogue/tasks/approve', [CatalogueController::class, 'approve']);
            Route::patch('/catalogue/settings', [CatalogueController::class, 'updateSettings']);
            Route::get('/questionnaires', [QuestionnaireAdminController::class, 'index']);
            Route::get('/questionnaires/{questionnaire}', [QuestionnaireAdminController::class, 'show']);
            Route::post('/questionnaires/{questionnaire}/questions', [QuestionnaireAdminController::class, 'storeQuestion']);
            Route::patch('/questions/{question}', [QuestionnaireAdminController::class, 'updateQuestion']);
        });

        Route::middleware('role:admin,supervisor')->prefix('admin')->group(function () {
            Route::get('/users', [UserAdminController::class, 'index']);
            Route::post('/users', [UserAdminController::class, 'store']);
            Route::get('/leads', [LeadAdminController::class, 'index']);
            Route::get('/leads/{lead}', [LeadAdminController::class, 'show']);
            Route::get('/societies', [SocietyAdminController::class, 'index']);
            Route::post('/societies', [SocietyAdminController::class, 'store']);
            Route::get('/societies/demand', [SocietyAdminController::class, 'demand']);
            Route::get('/societies/export', [SocietyAdminController::class, 'export']);
            Route::post('/societies/import', [SocietyAdminController::class, 'import']);
            Route::patch('/societies/{society}', [SocietyAdminController::class, 'update']);
            Route::post('/societies/{society}/approve', [SocietyAdminController::class, 'approve']);
            Route::post('/societies/{society}/deactivate', [SocietyAdminController::class, 'deactivate']);
            Route::post('/societies/{society}/merge', [SocietyAdminController::class, 'merge']);
        });
    });
});
