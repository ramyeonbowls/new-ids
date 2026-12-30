export function getPageTitle(pathname: string): string {
  const productMatch = pathname.match(/\/product-hierarchy\/level(\d+)$/)
  if (productMatch) return `Product Hierarchy Level ${productMatch[1]}`

  const titles: Record<string, string> = {
    "/sales-organizations/regions": "Region",
    "/sales-organizations/entities": "Entity",
    "/sales-organizations/branches": "Branch",
    "/sales-order/customer/customer-titles": "Customer Title",
    "/product-master/price-types": "Price Type",
    "/product-master/model-products": "Model Product",
    "/product-master/product-masters": "Product Master",
    "/product-master/pack-types": "Pack Type",
    "/product-master/pack-sizes": "Pack Size",
    "/product-master/seasons": "Season",
    "/product-master/uom-masters": "UOM Master",
    "/sales-order/employee/employee-levels": "Employee Level",
    "/sales-order/employee/employees": "Employee Master",
    "/sales-order/salesman/shipping-zones": "Shipping Zone",
    "/sales-order/salesman/salesman-categories": "Salesman Category",
    "/sales-order/salesman/salesman-groups": "Salesman Group",
    "/sales-order/salesman/sim-types": "SIM Type",
    "/sales-order/salesman/salesman-operation-types": "Saleman Operation Type",
    "/sales-order/salesman/salesman-masters": "Salesman Master",
    "/sales-order/vendor/vendor-types": "Vendor Type",
    "/sales-order/vendor/vendor-categories": "Vendor Category",
    "/sales-order/vendor/vendor-classifications": "Vendor Classification",
    "/sales-order/vendor/vendor-masters": "Vendor Master",
    "/sales-order/vendor/lead-time-masters": "Lead Time Master",
    "/sales-order/vendor/vendor-branch-mappings": "Vendor Mapping To Branch",
    "/sales-order/expedisi/expedisi-masters": "Expedisi Master",
    "/general-master/user-master-group": "User Master Group",
    "/tax-master/master-taxes": "Master Tax",
    "/tax-master/master-unit-taxes": "Master Unit Tax",
    "/tax-master/tax-types": "Parameter Tipe Tax",
    "/gl-master/account-types": "Account Type",
    "/gl-master/system-usages": "System Usage",
    "/gl-master/journal-types": "Journal Type",
    "/gl-master/batch-sources": "Batch Source",
    "/ar-master/general-parameters": "AR General Parameter",
    "/ar-master/materai": "Biaya Materai",
    "/ar-master/ar-types": "AR Type",
    "/ar-master/ar-payments": "Master AR Payment",
    "/sales-order/customer/customer-masters": "Customer Master",
    "/gl-master/master-coa": "Master COA",
    "/gl-master/address-book-types": "Address Book Type",
    "/gl-master/address-books": "Address Book",
    "/gl-master/cost-centers": "Cost Center",
    "/gl-master/report-setups": "Setup Parameter Report",
    "/inventory-master/inventory-transaction-types": "Inventory Transaction Type",
    "/inventory-master/inventory-transfer-types": "Inventory Transfer Type",
    "/inventory-master/warehouse-types": "Warehouse Type",
    "/inventory-master/warehouse-masters": "Warehouse Master",
    "/inventory-master/warehouse-securities": "Warehouse Security",
    "/so-master/invoice-types": "Invoice Type",
    "/so-master/sales-order-types": "Sales Order Type",
    "/so-master/reason-cancellations": "Reason Of Cancellation",
    "/ap-master/ap-types": "AP Type",
    "/ap-master/ap-invoice-types": "AP Invoice Type",
    "/po-master/purchase-order-types": "Purchase Order Type",
    "/po-master/purchase-requisition-types": "Purchase Requisition Type",
    "/po-master/po-return-types": "PO Return Order Type",
    "/cb-master/bank-groups": "Bank Group",
    "/cb-master/bank-types": "Bank Type",
    "/cb-master/voucher-types": "Voucher Type",
    "/cb-master/currencies": "Currency Master",
  }

  if (titles[pathname]) return titles[pathname]
  if (pathname.includes("/customer-types")) return "Customer Type"
  if (pathname.includes("/customer-type-level2")) return "Customer Type Level 2"
  if (pathname.includes("/customer-type-level3")) return "Customer Type Level 3"
  if (pathname.includes("/customer-type-level4")) return "Customer Type Level 4"
  if (pathname.includes("/customer-type-level5")) return "Customer Type Level 5"
  if (pathname.includes("/customer-groups")) return "Customer Group"
  if (pathname.includes("/customer-classifications")) return "Customer Classification"
  if (pathname.includes("/customer-categories")) return "Customer Category"
  if (pathname.includes("/customer-counter-types")) return "Customer Counter Type"
  if (pathname.includes("/customer-districts")) return "Customer District"
  if (pathname.includes("/customer-beats")) return "Customer Beat"
  if (pathname.includes("/customer-sub-beats")) return "Customer Sub-Beat"
  if (pathname.includes("/customer-industries")) return "Customer Industry"
  if (pathname.includes("/customer-markets")) return "Customer Market"
  if (pathname.includes("/customer-locations")) return "Customer Location"
  if (pathname.includes("/customer-tops")) return "Customer TOP"
  return "Home"
}
