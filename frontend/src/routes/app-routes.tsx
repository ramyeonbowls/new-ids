import { Suspense, type ComponentType } from "react"
import type { User } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { Route, Routes } from "react-router-dom"

import {RegionPage} from "@/routes/lazy-pages"
import {EntityPage} from "@/routes/lazy-pages"
import {BranchPage} from "@/routes/lazy-pages"
import {CustomerTitlePage} from "@/routes/lazy-pages"
import {PriceTypePage} from "@/routes/lazy-pages"
import {ModelProductPage} from "@/routes/lazy-pages"
import {UOMMasterPage} from "@/routes/lazy-pages"
import {ProductHierarchyLevel1Page} from "@/routes/lazy-pages"
import {ProductHierarchyLevel2Page} from "@/routes/lazy-pages"
import {ProductHierarchyLevel3Page} from "@/routes/lazy-pages"
import {ProductHierarchyLevel4Page} from "@/routes/lazy-pages"
import {ProductHierarchyLevel5Page} from "@/routes/lazy-pages"
import {ProductHierarchyLevel6Page} from "@/routes/lazy-pages"
import {ProductHierarchyLevel7Page} from "@/routes/lazy-pages"
import {ProductHierarchyLevel8Page} from "@/routes/lazy-pages"
import {ProductHierarchyLevel9Page} from "@/routes/lazy-pages"
import {ProductHierarchyLevel10Page} from "@/routes/lazy-pages"
import {ProductHierarchyLevel11Page} from "@/routes/lazy-pages"
import {ProductHierarchyLevel12Page} from "@/routes/lazy-pages"
import {CustomerTypePage} from "@/routes/lazy-pages"
import {CustomerTypeLevel2Page} from "@/routes/lazy-pages"
import {CustomerTypeLevel3Page} from "@/routes/lazy-pages"
import {CustomerTypeLevel4Page} from "@/routes/lazy-pages"
import {CustomerTypeLevel5Page} from "@/routes/lazy-pages"
import {CustomerGroupPage} from "@/routes/lazy-pages"
import {CustomerClassificationPage} from "@/routes/lazy-pages"
import {CustomerCategoryPage} from "@/routes/lazy-pages"
import {CustomerCounterTypePage} from "@/routes/lazy-pages"
import {CustomerDistrictPage} from "@/routes/lazy-pages"
import {CustomerBeatPage} from "@/routes/lazy-pages"
import {CustomerSubBeatPage} from "@/routes/lazy-pages"
import {CustomerIndustryPage} from "@/routes/lazy-pages"
import {CustomerMarketPage} from "@/routes/lazy-pages"
import {CustomerLocationPage} from "@/routes/lazy-pages"
import {CustomerTopPage} from "@/routes/lazy-pages"
import {EmployeeLevelPage} from "@/routes/lazy-pages"
import {EmployeeMasterPage} from "@/routes/lazy-pages"
import {ShippingZonePage} from "@/routes/lazy-pages"
import {SalesmanCategoryPage} from "@/routes/lazy-pages"
import {SalesmanGroupPage} from "@/routes/lazy-pages"
import {SIMTypePage} from "@/routes/lazy-pages"
import {SalesmanOperationTypePage} from "@/routes/lazy-pages"
import {SalesmanMasterPage} from "@/routes/lazy-pages"
import {VendorTypePage} from "@/routes/lazy-pages"
import {VendorCategoryPage} from "@/routes/lazy-pages"
import {VendorClassificationPage} from "@/routes/lazy-pages"
import {ExpedisiMasterPage} from "@/routes/lazy-pages"
import {InventoryTransactionTypePage} from "@/routes/lazy-pages"
import {InventoryTransferTypePage} from "@/routes/lazy-pages"
import {WarehouseTypePage} from "@/routes/lazy-pages"
import {WarehouseMasterPage} from "@/routes/lazy-pages"
import {WarehouseSecurityPage} from "@/routes/lazy-pages"
import {MasterTaxPage} from "@/routes/lazy-pages"
import {MasterUnitTaxPage} from "@/routes/lazy-pages"
import {AccountTypePage} from "@/routes/lazy-pages"
import {SystemUsagePage} from "@/routes/lazy-pages"
import {MasterCOAPage} from "@/routes/lazy-pages"
import {AddressBookTypePage} from "@/routes/lazy-pages"
import {AddressBookPage} from "@/routes/lazy-pages"
import {CostCenterPage} from "@/routes/lazy-pages"
import {ReportSetupPage} from "@/routes/lazy-pages"
import {InvoiceTypePage} from "@/routes/lazy-pages"
import {SalesOrderTypePage} from "@/routes/lazy-pages"
import {ReasonOfCancellationPage} from "@/routes/lazy-pages"
import {APTypePage} from "@/routes/lazy-pages"
import {APInvoiceTypePage} from "@/routes/lazy-pages"
import {PurchaseOrderTypePage} from "@/routes/lazy-pages"
import {PurchaseRequisitionTypePage} from "@/routes/lazy-pages"
import {POReturnTypePage} from "@/routes/lazy-pages"
import {TaxTypePage} from "@/routes/lazy-pages"
import {VendorMasterPage} from "@/routes/lazy-pages"
import {BankGroupPage} from "@/routes/lazy-pages"
import {BankTypePage} from "@/routes/lazy-pages"
import {VoucherTypePage} from "@/routes/lazy-pages"
import {CurrencyMasterPage} from "@/routes/lazy-pages"
import {UserMasterGroupPage} from "@/routes/lazy-pages"

export function AppRoutes({ user }: { user: User }) {
  return (
    <Routes>

            <Route
              path="/sales-organizations/regions"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Region...
                    </p>
                  }
                >
                  <RegionPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-organizations/entities"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Entity...
                    </p>
                  }
                >
                  <EntityPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-organizations/branches"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Branch...
                    </p>
                  }
                >
                  <BranchPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/customer/customer-titles"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Customer Title...
                    </p>
                  }
                >
                  <CustomerTitlePage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/customer/customer-types"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Customer Type...
                    </p>
                  }
                >
                  <CustomerTypePage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/customer/customer-type-level2"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Customer Type Level 2...
                    </p>
                  }
                >
                  <CustomerTypeLevel2Page />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/customer/customer-type-level3"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Customer Type Level 3...
                    </p>
                  }
                >
                  <CustomerTypeLevel3Page />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/customer/customer-type-level4"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Customer Type Level 4...
                    </p>
                  }
                >
                  <CustomerTypeLevel4Page />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/customer/customer-type-level5"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Customer Type Level 5...
                    </p>
                  }
                >
                  <CustomerTypeLevel5Page />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/customer/customer-groups"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Customer Group...
                    </p>
                  }
                >
                  <CustomerGroupPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/customer/customer-classifications"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Customer Classification...
                    </p>
                  }
                >
                  <CustomerClassificationPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/customer/customer-categories"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Customer Category...
                    </p>
                  }
                >
                  <CustomerCategoryPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/customer/customer-counter-types"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Customer Counter Type...
                    </p>
                  }
                >
                  <CustomerCounterTypePage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/customer/customer-districts"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Customer District...
                    </p>
                  }
                >
                  <CustomerDistrictPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/customer/customer-beats"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Customer Beat...
                    </p>
                  }
                >
                  <CustomerBeatPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/customer/customer-sub-beats"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Customer Sub-Beat...
                    </p>
                  }
                >
                  <CustomerSubBeatPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/customer/customer-industries"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Customer Industry...
                    </p>
                  }
                >
                  <CustomerIndustryPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/customer/customer-markets"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Customer Market...
                    </p>
                  }
                >
                  <CustomerMarketPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/customer/customer-locations"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Customer Location...
                    </p>
                  }
                >
                  <CustomerLocationPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/customer/customer-tops"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Customer TOP...
                    </p>
                  }
                >
                  <CustomerTopPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/employee/employee-levels"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Employee Level...
                    </p>
                  }
                >
                  <EmployeeLevelPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/employee/employees"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Employee Master...
                    </p>
                  }
                >
                  <EmployeeMasterPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/salesman/shipping-zones"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Shipping Zone...
                    </p>
                  }
                >
                  <ShippingZonePage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/salesman/salesman-categories"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Salesman Category...
                    </p>
                  }
                >
                  <SalesmanCategoryPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/salesman/salesman-groups"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Salesman Group...
                    </p>
                  }
                >
                  <SalesmanGroupPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/salesman/sim-types"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading SIM Type...
                    </p>
                  }
                >
                  <SIMTypePage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/salesman/salesman-operation-types"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Saleman Operation Type...
                    </p>
                  }
                >
                  <SalesmanOperationTypePage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/salesman/salesman-masters"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Salesman Master...
                    </p>
                  }
                >
                  <SalesmanMasterPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/vendor/vendor-types"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Vendor Type...
                    </p>
                  }
                >
                  <VendorTypePage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/vendor/vendor-categories"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Vendor Category...
                    </p>
                  }
                >
                  <VendorCategoryPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/vendor/vendor-classifications"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Vendor Classification...
                    </p>
                  }
                >
                  <VendorClassificationPage />
                </Suspense>
              }
            />
            <Route
              path="/sales-order/expedisi/expedisi-masters"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Expedisi Master...
                    </p>
                  }
                >
                  <ExpedisiMasterPage />
                </Suspense>
              }
            />
            <Route
              path="/inventory-master/inventory-transaction-types"
              element={
                <Suspense fallback={<p role="status">Loading Inventory Transaction Type...</p>}>
                  <InventoryTransactionTypePage />
                </Suspense>
              }
            />
            <Route
              path="/inventory-master/inventory-transfer-types"
              element={
                <Suspense fallback={<p role="status">Loading Inventory Transfer Type...</p>}>
                  <InventoryTransferTypePage />
                </Suspense>
              }
            />
            <Route
              path="/inventory-master/warehouse-types"
              element={
                <Suspense fallback={<p role="status">Loading Warehouse Type...</p>}>
                  <WarehouseTypePage />
                </Suspense>
              }
            />
            <Route
              path="/inventory-master/warehouse-masters"
              element={
                <Suspense fallback={<p role="status">Loading Warehouse Master...</p>}>
                  <WarehouseMasterPage />
                </Suspense>
              }
            />
            <Route
              path="/inventory-master/warehouse-securities"
              element={
                <Suspense fallback={<p role="status">Loading Warehouse Security...</p>}>
                  <WarehouseSecurityPage />
                </Suspense>
              }
            />
            <Route
              path="/tax-master/master-taxes"
              element={
                <Suspense fallback={<p role="status">Loading Master Tax...</p>}>
                  <MasterTaxPage />
                </Suspense>
              }
            />
            <Route
              path="/tax-master/master-unit-taxes"
              element={
                <Suspense fallback={<p role="status">Loading Master Unit Tax...</p>}>
                  <MasterUnitTaxPage />
                </Suspense>
              }
            />
            <Route
              path="/gl-master/account-types"
              element={
                <Suspense fallback={<p role="status">Loading Account Type...</p>}>
                  <AccountTypePage />
                </Suspense>
              }
            />
            <Route
              path="/gl-master/system-usages"
              element={
                <Suspense fallback={<p role="status">Loading System Usage...</p>}>
                  <SystemUsagePage />
                </Suspense>
              }
            />
            <Route
              path="/gl-master/master-coa"
              element={
                <Suspense fallback={<p role="status">Loading Master COA...</p>}>
                  <MasterCOAPage />
                </Suspense>
              }
            />
            <Route
              path="/gl-master/address-book-types"
              element={
                <Suspense fallback={<p role="status">Loading Address Book Type...</p>}>
                  <AddressBookTypePage />
                </Suspense>
              }
            />
            <Route
              path="/gl-master/address-books"
              element={
                <Suspense fallback={<p role="status">Loading Address Book...</p>}>
                  <AddressBookPage />
                </Suspense>
              }
            />
            <Route
              path="/gl-master/cost-centers"
              element={
                <Suspense fallback={<p role="status">Loading Cost Center...</p>}>
                  <CostCenterPage />
                </Suspense>
              }
            />
            <Route
              path="/gl-master/report-setups"
              element={
                <Suspense fallback={<p role="status">Loading Setup Parameter Report...</p>}>
                  <ReportSetupPage />
                </Suspense>
              }
            />
            <Route
              path="/so-master/invoice-types"
              element={
                <Suspense fallback={<p role="status">Loading Invoice Type...</p>}>
                  <InvoiceTypePage />
                </Suspense>
              }
            />
            <Route
              path="/so-master/sales-order-types"
              element={
                <Suspense fallback={<p role="status">Loading Sales Order Type...</p>}>
                  <SalesOrderTypePage />
                </Suspense>
              }
            />
            <Route
              path="/so-master/reason-cancellations"
              element={
                <Suspense fallback={<p role="status">Loading Reason Of Cancellation...</p>}>
                  <ReasonOfCancellationPage />
                </Suspense>
              }
            />
            <Route
              path="/ap-master/ap-types"
              element={
                <Suspense fallback={<p role="status">Loading AP Type...</p>}>
                  <APTypePage />
                </Suspense>
              }
            />
            <Route
              path="/ap-master/ap-invoice-types"
              element={
                <Suspense fallback={<p role="status">Loading AP Invoice Type...</p>}>
                  <APInvoiceTypePage />
                </Suspense>
              }
            />
            <Route
              path="/po-master/purchase-order-types"
              element={
                <Suspense fallback={<p role="status">Loading Purchase Order Type...</p>}>
                  <PurchaseOrderTypePage />
                </Suspense>
              }
            />
            <Route
              path="/po-master/purchase-requisition-types"
              element={
                <Suspense fallback={<p role="status">Loading Purchase Requisition Type...</p>}>
                  <PurchaseRequisitionTypePage />
                </Suspense>
              }
            />
            <Route
              path="/cb-master/bank-groups"
              element={
                <Suspense fallback={<p role="status">Loading Bank Group...</p>}>
                  <BankGroupPage />
                </Suspense>
              }
            />
            <Route
              path="/cb-master/bank-types"
              element={
                <Suspense fallback={<p role="status">Loading Bank Type...</p>}>
                  <BankTypePage />
                </Suspense>
              }
            />
            <Route
              path="/cb-master/voucher-types"
              element={
                <Suspense fallback={<p role="status">Loading Voucher Type...</p>}>
                  <VoucherTypePage />
                </Suspense>
              }
            />
            <Route
              path="/cb-master/currencies"
              element={
                <Suspense fallback={<p role="status">Loading Currency Master...</p>}>
                  <CurrencyMasterPage />
                </Suspense>
              }
            />
            <Route
              path="/product-master/model-products"
              element={
                <Suspense fallback={<p role="status">Loading Model Product...</p>}>
                  <ModelProductPage />
                </Suspense>
              }
            />
            <Route
              path="/product-master/uom-masters"
              element={
                <Suspense fallback={<p role="status">Loading UOM Master...</p>}>
                  <UOMMasterPage />
                </Suspense>
              }
            />
            {[
              ["level1", ProductHierarchyLevel1Page, "Product Hierarchy Level 1"],
              ["level2", ProductHierarchyLevel2Page, "Product Hierarchy Level 2"],
              ["level3", ProductHierarchyLevel3Page, "Product Hierarchy Level 3"],
              ["level4", ProductHierarchyLevel4Page, "Product Hierarchy Level 4"],
              ["level5", ProductHierarchyLevel5Page, "Product Hierarchy Level 5"],
              ["level6", ProductHierarchyLevel6Page, "Product Hierarchy Level 6"],
              ["level7", ProductHierarchyLevel7Page, "Product Hierarchy Level 7"],
              ["level8", ProductHierarchyLevel8Page, "Product Hierarchy Level 8"],
              ["level9", ProductHierarchyLevel9Page, "Product Hierarchy Level 9"],
              ["level10", ProductHierarchyLevel10Page, "Product Hierarchy Level 10"],
              ["level11", ProductHierarchyLevel11Page, "Product Hierarchy Level 11"],
              ["level12", ProductHierarchyLevel12Page, "Product Hierarchy Level 12"],
            ].map(([level, Page, label]) => (
              <Route
                key={String(level)}
                path={`/product-master/product-hierarchy/${level}`}
                element={
                  <Suspense fallback={<p role="status">Loading {String(label)}...</p>}>
                    {(() => {
                      const PageComponent = Page as ComponentType
                      return <PageComponent />
                    })()}
                  </Suspense>
                }
              />
            ))}
            <Route
              path="/product-master/price-types"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading Price Type...
                    </p>
                  }
                >
                  <PriceTypePage />
                </Suspense>
              }
            />
            <Route
              path="/general-master/user-master-group"
              element={
                <Suspense
                  fallback={
                    <p role="status" className="text-sm text-muted-foreground">
                      Loading User Master Group...
                    </p>
                  }
                >
                  <UserMasterGroupPage />
                </Suspense>
              }
            />
            <Route
              path="*"
              element={
                <>
                  <div className="flex flex-col gap-3">
                    <p className="text-xs font-medium text-muted-foreground">WORKSPACE / HOME</p>
                    <h1 className="text-[28px] leading-9 font-semibold tracking-[-1.12px] sm:text-[32px] sm:leading-10 sm:tracking-[-1.28px]">
                      Welcome back, {user.name}
                    </h1>
                    <p className="text-base leading-relaxed text-muted-foreground">
                      You are signed in as {user.email}.
                    </p>
                  </div>
                  <Card className="max-w-2xl [--card-spacing:--spacing(8)]">
                    <CardHeader className="gap-2">
                      <div className="flex items-center justify-between gap-4">
                        <h2 className="text-xl font-semibold tracking-[-0.6px]">Account details</h2>
                        <span className="flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium">
                          <span className="size-1.5 rounded-full bg-emerald-500" />
                          Active
                        </span>
                      </div>
                      <CardDescription>Your signed-in workspace profile.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <dl className="grid gap-6 text-sm sm:grid-cols-2">
                        <div className="flex min-w-0 flex-col gap-2">
                          <dt className="text-muted-foreground">Name</dt>
                          <dd className="break-words font-medium">{user.name}</dd>
                        </div>
                        <div className="flex min-w-0 flex-col gap-2">
                          <dt className="text-muted-foreground">Email</dt>
                          <dd className="break-words font-medium">{user.email}</dd>
                        </div>
                      </dl>
                    </CardContent>
                  </Card>
                </>
              }
            />
            <Route path="/tax-master/tax-types" element={<Suspense fallback={<p role="status">Loading Parameter Tipe Tax...</p>}><TaxTypePage /></Suspense>} />
            <Route path="/po-master/po-return-types" element={<Suspense fallback={<p role="status">Loading PO Return Order Type...</p>}><POReturnTypePage /></Suspense>} />
            <Route path="/sales-order/vendor/vendor-masters" element={<Suspense fallback={<p role="status">Loading Vendor Master...</p>}><VendorMasterPage /></Suspense>} />
    </Routes>
  )
}
