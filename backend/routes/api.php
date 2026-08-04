<?php

use App\Http\Controllers\Api\AdvancedCtaLeadController;
use App\Http\Controllers\LeadController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\CtaLeadController;
use App\Http\Controllers\Api\JiraTicketController;
use App\Http\Controllers\Api\JobApplicationController;
use App\Http\Controllers\Api\PublicJobController;
use App\Http\Controllers\Api\PublicResourceController;
use Illuminate\Support\Facades\Route;

Route::post('/lead', [LeadController::class, 'store']);
Route::post('/cta-leads', [CtaLeadController::class, 'store']);
Route::post('/advanced-cta-leads', [AdvancedCtaLeadController::class, 'store']);
Route::post('/contact', [ContactController::class, 'store']);
Route::get('/resources', [PublicResourceController::class, 'index']);
Route::post('/resources/{aiResource}/download', [PublicResourceController::class, 'trackDownload']);
Route::get('/jobs', [PublicJobController::class, 'index']);
Route::get('/jobs/{aiJob}', [PublicJobController::class, 'show']);
Route::post('/job-applications', [JobApplicationController::class, 'store']);
Route::post('/future-opening-applications', [JobApplicationController::class, 'storeFutureOpening']);
Route::get('/job-applications/{jobApplication}/resume', [JobApplicationController::class, 'resume'])
    ->name('job-applications.resume');
Route::post('/support-tickets', [JiraTicketController::class, 'store']);
Route::get('/support-tickets/attachments/{attachment}', [JiraTicketController::class, 'downloadAttachment'])
    ->name('support-tickets.attachments.download');
