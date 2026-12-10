<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\GeneralMaster\ProductMaster\PriceTypeController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerBeatController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerCategoryController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerClassificationController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerCounterTypeController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerDistrictController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerGroupController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerIndustryController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerLocationController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerMarketController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerSubBeatController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerTitleController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerTopController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerTypeController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerTypeLevel2Controller;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerTypeLevel3Controller;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerTypeLevel4Controller;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerTypeLevel5Controller;
use App\Http\Controllers\GeneralMaster\SalesOrganization\BranchController;
use App\Http\Controllers\GeneralMaster\SalesOrganization\EntityController;
use App\Http\Controllers\GeneralMaster\SalesOrganization\RegionController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

Route::middleware('auth:api')->group(function (): void {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);

    foreach ([
        'regions' => RegionController::class,
        'entities' => EntityController::class,
        'branches' => BranchController::class,
        'customer-titles' => CustomerTitleController::class,
        'customer-types' => CustomerTypeController::class,
        'customer-type-level2' => CustomerTypeLevel2Controller::class,
        'customer-type-level3' => CustomerTypeLevel3Controller::class,
        'customer-type-level4' => CustomerTypeLevel4Controller::class,
        'customer-type-level5' => CustomerTypeLevel5Controller::class,
        'customer-groups' => CustomerGroupController::class,
        'customer-classifications' => CustomerClassificationController::class,
        'customer-categories' => CustomerCategoryController::class,
        'customer-counter-types' => CustomerCounterTypeController::class,
        'customer-districts' => CustomerDistrictController::class,
        'customer-beats' => CustomerBeatController::class,
        'customer-sub-beats' => CustomerSubBeatController::class,
        'customer-industries' => CustomerIndustryController::class,
        'customer-markets' => CustomerMarketController::class,
        'customer-locations' => CustomerLocationController::class,
        'customer-tops' => CustomerTopController::class,
        'price-types' => PriceTypeController::class,
    ] as $path => $controller) {
        Route::get("/{$path}", [$controller, 'index']);
        Route::post("/{$path}", [$controller, 'store']);
        $parameter = match ($path) {
            'regions' => 'region',
            'entities' => 'entity',
            'branches' => 'branch',
            'customer-titles' => 'customerTitle',
            'customer-types',
            'customer-type-level2',
            'customer-type-level3',
            'customer-type-level4',
            'customer-type-level5',
            'customer-groups',
            'customer-classifications',
            'customer-categories',
            'customer-counter-types',
            'customer-districts',
            'customer-beats',
            'customer-sub-beats',
            'customer-industries',
            'customer-markets',
            'customer-locations',
            'customer-tops',
            'price-types' => 'id',
        };
        Route::put("/{$path}/{{$parameter}}", [$controller, 'update']);
        Route::delete("/{$path}/{{$parameter}}", [$controller, 'destroy']);
        Route::post("/{$path}/import", [$controller, 'import']);
        Route::get("/{$path}/export", [$controller, 'export']);
    }
});
