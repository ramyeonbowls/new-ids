import { lazy } from "react"

const RegionPage = lazy(() =>
  import("@/features/general-master/sales-organization/regions").then((module) => ({ default: module.RegionPage })),
)
const EntityPage = lazy(() =>
  import("@/features/general-master/sales-organization/entities").then((module) => ({ default: module.EntityPage })),
)
const BranchPage = lazy(() =>
  import("@/features/general-master/sales-organization/branches").then((module) => ({ default: module.BranchPage })),
)
const CustomerTitlePage = lazy(() =>
  import("@/features/general-master/sales-order/customer/customer-title").then((module) => ({
    default: module.CustomerTitlePage,
  })),
)
const PriceTypePage = lazy(() =>
  import("@/features/general-master/product-master/price-type").then((module) => ({ default: module.PriceTypePage })),
)
const ProductMasterPage = lazy(() =>
  import("@/features/general-master/product-master/product-master").then((module) => ({
    default: module.ProductMasterPage,
  })),
)
const PackTypePage = lazy(() =>
  import("@/features/general-master/product-master/pack-type").then((module) => ({
    default: module.PackTypePage,
  })),
)
const PackSizePage = lazy(() =>
  import("@/features/general-master/product-master/pack-size").then((module) => ({
    default: module.PackSizePage,
  })),
)
const SeasonPage = lazy(() =>
  import("@/features/general-master/product-master/season").then((module) => ({
    default: module.SeasonPage,
  })),
)
const ModelProductPage = lazy(() =>
  import("@/features/general-master/product-master/model-product").then((module) => ({
    default: module.ModelProductPage,
  })),
)
const UOMMasterPage = lazy(() =>
  import("@/features/general-master/product-master/uom-master").then((module) => ({
    default: module.UOMMasterPage,
  })),
)
const ProductHierarchyLevel1Page = lazy(() =>
  import("@/features/general-master/product-master/product-hierarchy-level1").then((module) => ({
    default: module.ProductHierarchyLevel1Page,
  })),
)
const ProductHierarchyLevel2Page = lazy(() =>
  import("@/features/general-master/product-master/product-hierarchy-level2").then((module) => ({
    default: module.ProductHierarchyLevel2Page,
  })),
)
const ProductHierarchyLevel3Page = lazy(() =>
  import("@/features/general-master/product-master/product-hierarchy-level3").then((module) => ({
    default: module.ProductHierarchyLevel3Page,
  })),
)
const ProductHierarchyLevel4Page = lazy(() =>
  import("@/features/general-master/product-master/product-hierarchy-level4").then((module) => ({
    default: module.ProductHierarchyLevel4Page,
  })),
)
const ProductHierarchyLevel5Page = lazy(() =>
  import("@/features/general-master/product-master/product-hierarchy-level5").then((module) => ({
    default: module.ProductHierarchyLevel5Page,
  })),
)
const ProductHierarchyLevel6Page = lazy(() =>
  import("@/features/general-master/product-master/product-hierarchy-level6").then((module) => ({
    default: module.ProductHierarchyLevel6Page,
  })),
)
const ProductHierarchyLevel7Page = lazy(() =>
  import("@/features/general-master/product-master/product-hierarchy-level7").then((module) => ({
    default: module.ProductHierarchyLevel7Page,
  })),
)
const ProductHierarchyLevel8Page = lazy(() =>
  import("@/features/general-master/product-master/product-hierarchy-level8").then((module) => ({
    default: module.ProductHierarchyLevel8Page,
  })),
)
const ProductHierarchyLevel9Page = lazy(() =>
  import("@/features/general-master/product-master/product-hierarchy-level9").then((module) => ({
    default: module.ProductHierarchyLevel9Page,
  })),
)
const ProductHierarchyLevel10Page = lazy(() =>
  import("@/features/general-master/product-master/product-hierarchy-level10").then((module) => ({
    default: module.ProductHierarchyLevel10Page,
  })),
)
const ProductHierarchyLevel11Page = lazy(() =>
  import("@/features/general-master/product-master/product-hierarchy-level11").then((module) => ({
    default: module.ProductHierarchyLevel11Page,
  })),
)
const ProductHierarchyLevel12Page = lazy(() =>
  import("@/features/general-master/product-master/product-hierarchy-level12").then((module) => ({
    default: module.ProductHierarchyLevel12Page,
  })),
)
const CustomerTypePage = lazy(() =>
  import("@/features/general-master/sales-order/customer/customer-type").then((module) => ({
    default: module.CustomerTypePage,
  })),
)
const CustomerTypeLevel2Page = lazy(() =>
  import("@/features/general-master/sales-order/customer/customer-type-level2").then((module) => ({
    default: module.CustomerTypeLevel2Page,
  })),
)
const CustomerTypeLevel3Page = lazy(() =>
  import("@/features/general-master/sales-order/customer/customer-type-level3").then((module) => ({
    default: module.CustomerTypeLevel3Page,
  })),
)
const CustomerTypeLevel4Page = lazy(() =>
  import("@/features/general-master/sales-order/customer/customer-type-level4").then((module) => ({
    default: module.CustomerTypeLevel4Page,
  })),
)
const CustomerTypeLevel5Page = lazy(() =>
  import("@/features/general-master/sales-order/customer/customer-type-level5").then((module) => ({
    default: module.CustomerTypeLevel5Page,
  })),
)
const CustomerGroupPage = lazy(() =>
  import("@/features/general-master/sales-order/customer/customer-group").then((module) => ({
    default: module.CustomerGroupPage,
  })),
)
const CustomerClassificationPage = lazy(() =>
  import("@/features/general-master/sales-order/customer/customer-classification").then((module) => ({
    default: module.CustomerClassificationPage,
  })),
)
const CustomerCategoryPage = lazy(() =>
  import("@/features/general-master/sales-order/customer/customer-category").then((module) => ({
    default: module.CustomerCategoryPage,
  })),
)
const CustomerCounterTypePage = lazy(() =>
  import("@/features/general-master/sales-order/customer/customer-counter-type").then((module) => ({
    default: module.CustomerCounterTypePage,
  })),
)
const CustomerDistrictPage = lazy(() =>
  import("@/features/general-master/sales-order/customer/customer-district").then((module) => ({
    default: module.CustomerDistrictPage,
  })),
)
const CustomerBeatPage = lazy(() =>
  import("@/features/general-master/sales-order/customer/customer-beat").then((module) => ({
    default: module.CustomerBeatPage,
  })),
)
const CustomerSubBeatPage = lazy(() =>
  import("@/features/general-master/sales-order/customer/customer-sub-beat").then((module) => ({
    default: module.CustomerSubBeatPage,
  })),
)
const CustomerIndustryPage = lazy(() =>
  import("@/features/general-master/sales-order/customer/customer-industry").then((module) => ({
    default: module.CustomerIndustryPage,
  })),
)
const CustomerMarketPage = lazy(() =>
  import("@/features/general-master/sales-order/customer/customer-market").then((module) => ({
    default: module.CustomerMarketPage,
  })),
)
const CustomerLocationPage = lazy(() =>
  import("@/features/general-master/sales-order/customer/customer-location").then((module) => ({
    default: module.CustomerLocationPage,
  })),
)
const CustomerTopPage = lazy(() =>
  import("@/features/general-master/sales-order/customer/customer-top").then((module) => ({
    default: module.CustomerTopPage,
  })),
)
const EmployeeLevelPage = lazy(() =>
  import("@/features/general-master/employee/employee-level").then((module) => ({
    default: module.EmployeeLevelPage,
  })),
)
const EmployeeMasterPage = lazy(() =>
  import("@/features/general-master/employee/employee-master").then((module) => ({
    default: module.EmployeeMasterPage,
  })),
)
const ShippingZonePage = lazy(() =>
  import("@/features/general-master/sales-order/salesman/shipping-zone").then((module) => ({
    default: module.ShippingZonePage,
  })),
)
const SalesmanCategoryPage = lazy(() =>
  import("@/features/general-master/sales-order/salesman/salesman-category").then((module) => ({
    default: module.SalesmanCategoryPage,
  })),
)
const SalesmanGroupPage = lazy(() =>
  import("@/features/general-master/sales-order/salesman/salesman-group").then((module) => ({
    default: module.SalesmanGroupPage,
  })),
)
const SIMTypePage = lazy(() =>
  import("@/features/general-master/sales-order/salesman/sim-type").then((module) => ({
    default: module.SIMTypePage,
  })),
)
const SalesmanOperationTypePage = lazy(() =>
  import("@/features/general-master/sales-order/salesman/salesman-operation-type").then((module) => ({
    default: module.SalesmanOperationTypePage,
  })),
)
const CustomerMasterPage = lazy(() =>
  import("@/features/general-master/sales-order/customer/customer-master").then((module) => ({
    default: module.CustomerMasterPage,
  })),
)
const SalesmanMasterPage = lazy(() =>
  import("@/features/general-master/sales-order/salesman/salesman-master").then((module) => ({
    default: module.SalesmanMasterPage,
  })),
)
const LeadTimeMasterPage = lazy(() =>
  import("@/features/general-master/sales-order/vendor/lead-time-master").then((module) => ({
    default: module.LeadTimeMasterPage,
  })),
)
const VendorBranchMappingPage = lazy(() =>
  import("@/features/general-master/sales-order/vendor/vendor-branch-mapping").then((module) => ({
    default: module.VendorBranchMappingPage,
  })),
)
const VendorTypePage = lazy(() =>
  import("@/features/general-master/sales-order/vendor/vendor-type").then((module) => ({
    default: module.VendorTypePage,
  })),
)
const VendorCategoryPage = lazy(() =>
  import("@/features/general-master/sales-order/vendor/vendor-category").then((module) => ({
    default: module.VendorCategoryPage,
  })),
)
const VendorClassificationPage = lazy(() =>
  import("@/features/general-master/sales-order/vendor/vendor-classification").then((module) => ({
    default: module.VendorClassificationPage,
  })),
)
const ExpedisiMasterPage = lazy(() =>
  import("@/features/general-master/sales-order/expedisi/expedisi-master").then((module) => ({
    default: module.ExpedisiMasterPage,
  })),
)
const InventoryTransactionTypePage = lazy(() =>
  import("@/features/general-master/inventory/inventory-transaction-type").then((module) => ({
    default: module.InventoryTransactionTypePage,
  })),
)
const InventoryTransferTypePage = lazy(() =>
  import("@/features/general-master/inventory/inventory-transfer-type").then((module) => ({
    default: module.InventoryTransferTypePage,
  })),
)
const WarehouseTypePage = lazy(() =>
  import("@/features/general-master/inventory/warehouse-type").then((module) => ({
    default: module.WarehouseTypePage,
  })),
)
const WarehouseMasterPage = lazy(() =>
  import("@/features/general-master/inventory/warehouse-master").then((module) => ({
    default: module.WarehouseMasterPage,
  })),
)
const WarehouseSecurityPage = lazy(() =>
  import("@/features/general-master/inventory/warehouse-security").then((module) => ({
    default: module.WarehouseSecurityPage,
  })),
)
const MasterTaxPage = lazy(() =>
  import("@/features/general-master/tax/master-tax").then((module) => ({ default: module.MasterTaxPage })),
)
const MasterUnitTaxPage = lazy(() =>
  import("@/features/general-master/tax/master-unit-tax").then((module) => ({ default: module.MasterUnitTaxPage })),
)
const AccountTypePage = lazy(() =>
  import("@/features/general-master/gl/account-type").then((module) => ({ default: module.AccountTypePage })),
)
const SystemUsagePage = lazy(() =>
  import("@/features/general-master/gl/system-usage").then((module) => ({ default: module.SystemUsagePage })),
)
const JournalTypePage = lazy(() =>
  import("@/features/general-master/gl/journal-type").then((module) => ({ default: module.JournalTypePage })),
)
const BatchSourcePage = lazy(() =>
  import("@/features/general-master/gl/batch-source").then((module) => ({ default: module.BatchSourcePage })),
)
const ARGeneralParameterPage = lazy(() =>
  import("@/features/general-master/ar/ar-general-parameter").then((module) => ({
    default: module.ARGeneralParameterPage,
  })),
)
const MateraiPage = lazy(() =>
  import("@/features/general-master/ar/materai").then((module) => ({ default: module.MateraiPage })),
)
const ARTypePage = lazy(() =>
  import("@/features/general-master/ar/ar-type").then((module) => ({ default: module.ARTypePage })),
)
const ARPaymentPage = lazy(() =>
  import("@/features/general-master/ar/ar-payment").then((module) => ({ default: module.ARPaymentPage })),
)
const MasterCOAPage = lazy(() =>
  import("@/features/general-master/gl/master-coa").then((module) => ({ default: module.MasterCOAPage })),
)
const AddressBookTypePage = lazy(() =>
  import("@/features/general-master/gl/address-book-type").then((module) => ({ default: module.AddressBookTypePage })),
)
const AddressBookPage = lazy(() =>
  import("@/features/general-master/gl/address-book").then((module) => ({ default: module.AddressBookPage })),
)
const CostCenterPage = lazy(() =>
  import("@/features/general-master/gl/cost-center").then((module) => ({ default: module.CostCenterPage })),
)
const ReportSetupPage = lazy(() =>
  import("@/features/general-master/gl/report-setup").then((module) => ({ default: module.ReportSetupPage })),
)
const InvoiceTypePage = lazy(() =>
  import("@/features/general-master/so/invoice-type").then((module) => ({ default: module.InvoiceTypePage })),
)
const SalesOrderTypePage = lazy(() =>
  import("@/features/general-master/so/sales-order-type").then((module) => ({ default: module.SalesOrderTypePage })),
)
const ReasonOfCancellationPage = lazy(() =>
  import("@/features/general-master/so/reason-of-cancellation").then((module) => ({
    default: module.ReasonOfCancellationPage,
  })),
)
const APTypePage = lazy(() =>
  import("@/features/general-master/ap/ap-type").then((module) => ({ default: module.APTypePage })),
)
const APInvoiceTypePage = lazy(() =>
  import("@/features/general-master/ap/ap-invoice-type").then((module) => ({ default: module.APInvoiceTypePage })),
)
const PurchaseOrderTypePage = lazy(() =>
  import("@/features/general-master/po/purchase-order-type").then((module) => ({
    default: module.PurchaseOrderTypePage,
  })),
)
const PurchaseRequisitionTypePage = lazy(() =>
  import("@/features/general-master/po/purchase-requisition-type").then((module) => ({
    default: module.PurchaseRequisitionTypePage,
  })),
)
const BankGroupPage = lazy(() =>
  import("@/features/general-master/cb/bank-group").then((module) => ({ default: module.BankGroupPage })),
)
const BankTypePage = lazy(() =>
  import("@/features/general-master/cb/bank-type").then((module) => ({ default: module.BankTypePage })),
)
const VoucherTypePage = lazy(() =>
  import("@/features/general-master/cb/voucher-type").then((module) => ({ default: module.VoucherTypePage })),
)
const CurrencyMasterPage = lazy(() =>
  import("@/features/general-master/cb/currency-master").then((module) => ({ default: module.CurrencyMasterPage })),
)
const POReturnTypePage = lazy(() =>
  import("@/features/general-master/po/po-return-type").then((module) => ({ default: module.POReturnTypePage })),
)
const TaxTypePage = lazy(() =>
  import("@/features/general-master/tax/tax-type").then((module) => ({ default: module.TaxTypePage })),
)
const VendorMasterPage = lazy(() =>
  import("@/features/general-master/sales-order/vendor/vendor-master").then((module) => ({
    default: module.VendorMasterPage,
  })),
)
const UserMasterGroupPage = lazy(() =>
  import("@/features/general-master/user-master-group").then((module) => ({
    default: module.UserMasterGroupPage,
  })),
)

export {
  RegionPage,
  EntityPage,
  BranchPage,
  CustomerTitlePage,
  PriceTypePage,
  ModelProductPage,
  ProductMasterPage,
  PackTypePage,
  PackSizePage,
  SeasonPage,
  UOMMasterPage,
  ProductHierarchyLevel1Page,
  ProductHierarchyLevel2Page,
  ProductHierarchyLevel3Page,
  ProductHierarchyLevel4Page,
  ProductHierarchyLevel5Page,
  ProductHierarchyLevel6Page,
  ProductHierarchyLevel7Page,
  ProductHierarchyLevel8Page,
  ProductHierarchyLevel9Page,
  ProductHierarchyLevel10Page,
  ProductHierarchyLevel11Page,
  ProductHierarchyLevel12Page,
  CustomerTypePage,
  CustomerTypeLevel2Page,
  CustomerTypeLevel3Page,
  CustomerTypeLevel4Page,
  CustomerTypeLevel5Page,
  CustomerGroupPage,
  CustomerClassificationPage,
  CustomerCategoryPage,
  CustomerCounterTypePage,
  CustomerDistrictPage,
  CustomerBeatPage,
  CustomerSubBeatPage,
  CustomerIndustryPage,
  CustomerMarketPage,
  CustomerLocationPage,
  CustomerTopPage,
  EmployeeLevelPage,
  EmployeeMasterPage,
  ShippingZonePage,
  SalesmanCategoryPage,
  SalesmanGroupPage,
  SIMTypePage,
  SalesmanOperationTypePage,
  SalesmanMasterPage,
  CustomerMasterPage,
  LeadTimeMasterPage,
  VendorBranchMappingPage,
  VendorTypePage,
  VendorCategoryPage,
  VendorClassificationPage,
  ExpedisiMasterPage,
  InventoryTransactionTypePage,
  InventoryTransferTypePage,
  WarehouseTypePage,
  WarehouseMasterPage,
  WarehouseSecurityPage,
  MasterTaxPage,
  MasterUnitTaxPage,
  AccountTypePage,
  SystemUsagePage,
  JournalTypePage,
  BatchSourcePage,
  ARGeneralParameterPage,
  MateraiPage,
  ARTypePage,
  ARPaymentPage,
  MasterCOAPage,
  AddressBookTypePage,
  AddressBookPage,
  CostCenterPage,
  ReportSetupPage,
  InvoiceTypePage,
  SalesOrderTypePage,
  ReasonOfCancellationPage,
  APTypePage,
  APInvoiceTypePage,
  PurchaseOrderTypePage,
  PurchaseRequisitionTypePage,
  POReturnTypePage,
  BankGroupPage,
  BankTypePage,
  VoucherTypePage,
  TaxTypePage,
  VendorMasterPage,
  CurrencyMasterPage,
  UserMasterGroupPage,
}
