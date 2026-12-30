<?php

use App\Http\Controllers\ActivityLogController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\GeneralMaster\AP\APInvoiceTypeController;
use App\Http\Controllers\GeneralMaster\AP\APTypeController;
use App\Http\Controllers\GeneralMaster\AR\ARGeneralParameterController;
use App\Http\Controllers\GeneralMaster\AR\ARPaymentController;
use App\Http\Controllers\GeneralMaster\AR\ARPaymentTemplateController;
use App\Http\Controllers\GeneralMaster\AR\ARTypeController;
use App\Http\Controllers\GeneralMaster\AR\MateraiController;
use App\Http\Controllers\GeneralMaster\CB\BankGroupController;
use App\Http\Controllers\GeneralMaster\CB\BankTypeController;
use App\Http\Controllers\GeneralMaster\CB\CurrencyController;
use App\Http\Controllers\GeneralMaster\CB\VoucherTypeController;
use App\Http\Controllers\GeneralMaster\GL\AccountTypeController;
use App\Http\Controllers\GeneralMaster\GL\AddressBookController;
use App\Http\Controllers\GeneralMaster\GL\AddressBookTypeController;
use App\Http\Controllers\GeneralMaster\GL\BatchSourceController;
use App\Http\Controllers\GeneralMaster\GL\CostCenterController;
use App\Http\Controllers\GeneralMaster\GL\JournalTypeController;
use App\Http\Controllers\GeneralMaster\GL\MasterCOAController;
use App\Http\Controllers\GeneralMaster\GL\ReportSetupController;
use App\Http\Controllers\GeneralMaster\GL\SystemUsageController;
use App\Http\Controllers\GeneralMaster\Inventory\InventoryTransactionTypeController;
use App\Http\Controllers\GeneralMaster\Inventory\InventoryTransferTypeController;
use App\Http\Controllers\GeneralMaster\Inventory\WarehouseMasterController;
use App\Http\Controllers\GeneralMaster\Inventory\WarehouseSecurityController;
use App\Http\Controllers\GeneralMaster\Inventory\WarehouseTypeController;
use App\Http\Controllers\GeneralMaster\PO\POReturnTypeController;
use App\Http\Controllers\GeneralMaster\PO\PurchaseOrderTypeController;
use App\Http\Controllers\GeneralMaster\PO\PurchaseRequisitionTypeController;
use App\Http\Controllers\GeneralMaster\ProductMaster\ModelProductController;
use App\Http\Controllers\GeneralMaster\ProductMaster\PackSizeController;
use App\Http\Controllers\GeneralMaster\ProductMaster\PackTypeController;
use App\Http\Controllers\GeneralMaster\ProductMaster\PriceTypeController;
use App\Http\Controllers\GeneralMaster\ProductMaster\ProductHierarchyLevel10Controller;
use App\Http\Controllers\GeneralMaster\ProductMaster\ProductHierarchyLevel11Controller;
use App\Http\Controllers\GeneralMaster\ProductMaster\ProductHierarchyLevel12Controller;
use App\Http\Controllers\GeneralMaster\ProductMaster\ProductHierarchyLevel2Controller;
use App\Http\Controllers\GeneralMaster\ProductMaster\ProductHierarchyLevel3Controller;
use App\Http\Controllers\GeneralMaster\ProductMaster\ProductHierarchyLevel4Controller;
use App\Http\Controllers\GeneralMaster\ProductMaster\ProductHierarchyLevel5Controller;
use App\Http\Controllers\GeneralMaster\ProductMaster\ProductHierarchyLevel6Controller;
use App\Http\Controllers\GeneralMaster\ProductMaster\ProductHierarchyLevel7Controller;
use App\Http\Controllers\GeneralMaster\ProductMaster\ProductHierarchyLevel8Controller;
use App\Http\Controllers\GeneralMaster\ProductMaster\ProductHierarchyLevel9Controller;
use App\Http\Controllers\GeneralMaster\ProductMaster\ProductHierarchyLineController;
use App\Http\Controllers\GeneralMaster\ProductMaster\ProductMasterController;
use App\Http\Controllers\GeneralMaster\ProductMaster\SeasonController;
use App\Http\Controllers\GeneralMaster\ProductMaster\UOMMasterController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerBeatController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerCategoryController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerClassificationController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerCounterTypeController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerDistrictController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerGroupController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerIndustryController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerLocationController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerMarketController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerMasterController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerSubBeatController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerTitleController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerTopController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerTypeController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerTypeLevel2Controller;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerTypeLevel3Controller;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerTypeLevel4Controller;
use App\Http\Controllers\GeneralMaster\SalesOrder\Customer\CustomerTypeLevel5Controller;
use App\Http\Controllers\GeneralMaster\SalesOrder\Employee\EmployeeController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Employee\EmployeeLevelController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Expedisi\ExpedisiMasterController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Salesman\SalesmanCategoryController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Salesman\SalesmanGroupController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Salesman\SalesmanMasterController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Salesman\SalesmanOperationTypeController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Salesman\ShippingZoneController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Salesman\SIMTypeController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Vendor\LeadTimeMasterController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Vendor\VendorBranchMappingController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Vendor\VendorCategoryController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Vendor\VendorClassificationController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Vendor\VendorMasterController;
use App\Http\Controllers\GeneralMaster\SalesOrder\Vendor\VendorTypeController;
use App\Http\Controllers\GeneralMaster\SalesOrganization\BranchController;
use App\Http\Controllers\GeneralMaster\SalesOrganization\EntityController;
use App\Http\Controllers\GeneralMaster\SalesOrganization\RegionController;
use App\Http\Controllers\GeneralMaster\SO\InvoiceTypeController;
use App\Http\Controllers\GeneralMaster\SO\OrderTypeController;
use App\Http\Controllers\GeneralMaster\SO\ReasonOfCancellationController;
use App\Http\Controllers\GeneralMaster\Tax\MasterTaxController;
use App\Http\Controllers\GeneralMaster\Tax\MasterUnitTaxController;
use App\Http\Controllers\GeneralMaster\Tax\TaxTypeController;
use App\Http\Controllers\GeneralMaster\UserMaster\UserGroupAclController;
use App\Http\Controllers\GeneralMaster\UserMaster\UserGroupController;
use App\Http\Controllers\GeneralMaster\UserMaster\UserMasterGroupController;
use App\Http\Controllers\GeneralMaster\UserMaster\WebMenuController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

Route::middleware('auth:api')->group(function (): void {
    Route::get('/user', [AuthController::class, 'user']);
    Route::get('/activity-logs', [ActivityLogController::class, 'index']);
    Route::get('/warehouse-securities/users', [WarehouseSecurityController::class, 'users']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/user-master-groups', [UserMasterGroupController::class, 'store']);
    Route::get('/user-master-groups/menus', [UserMasterGroupController::class, 'menus']);
    Route::get('/user-master-groups', [UserMasterGroupController::class, 'index']);
    Route::put('/user-master-groups/{id}', [UserMasterGroupController::class, 'update']);
    Route::delete('/user-master-groups/{id}', [UserMasterGroupController::class, 'destroy']);
    Route::post('/user-master-groups/import', [UserMasterGroupController::class, 'import']);
    Route::get('/user-master-groups/export', [UserMasterGroupController::class, 'export']);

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
        'customer-masters' => CustomerMasterController::class,
        'price-types' => PriceTypeController::class,
        'product-models' => ModelProductController::class,
        'uom-masters' => UOMMasterController::class,
        'pack-types' => PackTypeController::class,
        'pack-sizes' => PackSizeController::class,
        'seasons' => SeasonController::class,
        'product-masters' => ProductMasterController::class,
        'product-hierarchy-level1' => ProductHierarchyLineController::class,
        'product-hierarchy-level2' => ProductHierarchyLevel2Controller::class,
        'product-hierarchy-level3' => ProductHierarchyLevel3Controller::class,
        'product-hierarchy-level4' => ProductHierarchyLevel4Controller::class,
        'product-hierarchy-level5' => ProductHierarchyLevel5Controller::class,
        'product-hierarchy-level6' => ProductHierarchyLevel6Controller::class,
        'product-hierarchy-level7' => ProductHierarchyLevel7Controller::class,
        'product-hierarchy-level8' => ProductHierarchyLevel8Controller::class,
        'product-hierarchy-level9' => ProductHierarchyLevel9Controller::class,
        'product-hierarchy-level10' => ProductHierarchyLevel10Controller::class,
        'product-hierarchy-level11' => ProductHierarchyLevel11Controller::class,
        'product-hierarchy-level12' => ProductHierarchyLevel12Controller::class,
        'employee-levels' => EmployeeLevelController::class,
        'employees' => EmployeeController::class,
        'shipping-zones' => ShippingZoneController::class,
        'salesman-categories' => SalesmanCategoryController::class,
        'salesman-groups' => SalesmanGroupController::class,
        'sim-types' => SIMTypeController::class,
        'salesman-operation-types' => SalesmanOperationTypeController::class,
        'salesman-masters' => SalesmanMasterController::class,
        'vendor-types' => VendorTypeController::class,
        'vendor-categories' => VendorCategoryController::class,
        'vendor-classifications' => VendorClassificationController::class,
        'vendor-masters' => VendorMasterController::class,
        'lead-time-masters' => LeadTimeMasterController::class,
        'vendor-branch-mappings' => VendorBranchMappingController::class,
        'expedisi-masters' => ExpedisiMasterController::class,
        'inventory-transaction-types' => InventoryTransactionTypeController::class,
        'inventory-transfer-types' => InventoryTransferTypeController::class,
        'warehouse-types' => WarehouseTypeController::class,
        'warehouse-masters' => WarehouseMasterController::class,
        'warehouse-securities' => WarehouseSecurityController::class,
        'gl-account-types' => AccountTypeController::class,
        'gl-system-usages' => SystemUsageController::class,
        'gl-master-coa' => MasterCOAController::class,
        'gl-address-book-types' => AddressBookTypeController::class,
        'gl-address-books' => AddressBookController::class,
        'gl-cost-centers' => CostCenterController::class,
        'gl-report-setups' => ReportSetupController::class,
        'gl-journal-types' => JournalTypeController::class,
        'gl-batch-sources' => BatchSourceController::class,
        'ar-general-parameters' => ARGeneralParameterController::class,
        'ar-materai' => MateraiController::class,
        'ar-types' => ARTypeController::class,
        'ar-payments' => ARPaymentController::class,
        'ar-payment-templates' => ARPaymentTemplateController::class,
        'so-invoice-types' => InvoiceTypeController::class,
        'so-order-types' => OrderTypeController::class,
        'so-reasons' => ReasonOfCancellationController::class,
        'po-purchase-order-types' => PurchaseOrderTypeController::class,
        'po-purchase-requisition-types' => PurchaseRequisitionTypeController::class,
        'po-return-types' => POReturnTypeController::class,
        'ap-types' => APTypeController::class,
        'ap-invoice-types' => APInvoiceTypeController::class,
        'cb-bank-groups' => BankGroupController::class,
        'cb-bank-types' => BankTypeController::class,
        'cb-voucher-types' => VoucherTypeController::class,
        'cb-currencies' => CurrencyController::class,
        'master-taxes' => MasterTaxController::class,
        'master-unit-taxes' => MasterUnitTaxController::class,
        'tax-types' => TaxTypeController::class,
        'user-groups' => UserGroupController::class,
        'web-menus' => WebMenuController::class,
        'user-group-acls' => UserGroupAclController::class,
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
            'customer-masters',
            'user-groups',
            'web-menus',
            'user-group-acls',
            'product-models',
            'uom-masters',
            'pack-types',
            'pack-sizes',
            'seasons',
            'product-masters',
            'product-hierarchy-level1',
            'product-hierarchy-level2',
            'product-hierarchy-level3',
            'product-hierarchy-level4',
            'product-hierarchy-level5',
            'product-hierarchy-level6',
            'product-hierarchy-level7',
            'product-hierarchy-level8',
            'product-hierarchy-level9',
            'product-hierarchy-level10',
            'product-hierarchy-level11',
            'product-hierarchy-level12',
            'employee-levels',
            'employees',
            'shipping-zones',
            'salesman-categories',
            'salesman-groups',
            'sim-types',
            'salesman-operation-types',
            'salesman-masters',
            'vendor-types',
            'vendor-categories',
            'vendor-classifications',
            'vendor-masters',
            'lead-time-masters',
            'vendor-branch-mappings',
            'expedisi-masters',
            'inventory-transaction-types',
            'inventory-transfer-types',
            'warehouse-types',
            'warehouse-masters',
            'warehouse-securities',
            'gl-account-types',
            'gl-system-usages',
            'gl-master-coa',
            'gl-address-book-types',
            'gl-address-books',
            'gl-cost-centers',
            'gl-report-setups',
            'gl-journal-types',
            'gl-batch-sources',
            'ar-general-parameters',
            'ar-materai',
            'ar-types',
            'ar-payments',
            'ar-payment-templates',
            'so-invoice-types',
            'so-order-types',
            'so-reasons',
            'po-purchase-order-types',
            'po-purchase-requisition-types',
            'po-return-types',
            'ap-types',
            'ap-invoice-types',
            'cb-bank-groups',
            'cb-bank-types',
            'cb-voucher-types',
            'cb-currencies',
            'master-taxes',
            'master-unit-taxes',
            'tax-types',
            'price-types' => 'id',
        };
        Route::put("/{$path}/{{$parameter}}", [$controller, 'update']);
        Route::delete("/{$path}/{{$parameter}}", [$controller, 'destroy']);
        Route::post("/{$path}/import", [$controller, 'import']);
        Route::get("/{$path}/export", [$controller, 'export']);
    }

    Route::get('/customer-masters/options', [CustomerMasterController::class, 'options']);
    Route::get('/salesman-masters/options', [SalesmanMasterController::class, 'options']);
    Route::get('/vendor-masters/options', [VendorMasterController::class, 'options']);
    Route::get('/lead-time-masters/options', [LeadTimeMasterController::class, 'options']);
    Route::get('/vendor-branch-mappings/options', [VendorBranchMappingController::class, 'options']);
    Route::get('/product-masters/options', [ProductMasterController::class, 'options']);
    Route::get('/warehouse-securities/warehouses', [WarehouseSecurityController::class, 'warehouses']);

    Route::get('/so-order-types/{id}/customer-types', [OrderTypeController::class, 'customerTypes']);
});
