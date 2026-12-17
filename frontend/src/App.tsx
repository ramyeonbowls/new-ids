import { lazy, Suspense, useEffect, useState, type ComponentType } from "react"
import { ChevronRightIcon } from "lucide-react"
import { Route, Routes, useLocation } from "react-router-dom"

import { AppSidebar } from "@/components/app-sidebar"
import { LoginForm } from "@/components/login-form"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { ApiError, getUser, login, logout, type User } from "@/lib/auth"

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
const ModelProductPage = lazy(() =>
  import("@/features/general-master/product-master/model-product").then((module) => ({
    default: module.ModelProductPage,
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
const UserMasterGroupPage = lazy(() =>
  import("@/features/general-master/user-master-group").then((module) => ({
    default: module.UserMasterGroupPage,
  })),
)

const TOKEN_KEY = "ids.auth.token"

type AuthState =
  | { status: "loading" }
  | { status: "signed-out" }
  | { status: "signed-in"; token: string; user: User }
  | { status: "error"; message: string }

function App() {
  const { pathname } = useLocation()
  const [auth, setAuth] = useState<AuthState>({ status: "loading" })
  const [retry, setRetry] = useState(0)
  const [logoutError, setLogoutError] = useState("")
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    async function restoreSession() {
      try {
        const token = sessionStorage.getItem(TOKEN_KEY)
        if (!token) {
          setAuth({ status: "signed-out" })
          return
        }
        const user = await getUser(token, controller.signal)
        if (!controller.signal.aborted) setAuth({ status: "signed-in", token, user })
      } catch (error) {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.status === 401) {
          try {
            sessionStorage.removeItem(TOKEN_KEY)
            setAuth({ status: "signed-out" })
          } catch {
            setAuth({ status: "error", message: "Session storage is unavailable in this browser." })
          }
          return
        }
        setAuth({
          status: "error",
          message: error instanceof Error ? error.message : "Your session could not be checked.",
        })
      }
    }
    void restoreSession()
    return () => controller.abort()
  }, [retry])

  async function handleLogin(email: string, password: string) {
    const { token, user } = await login(email, password)
    try {
      sessionStorage.setItem(TOKEN_KEY, token)
    } catch {
      await logout(token)
      throw new Error("Session storage is unavailable in this browser.")
    }
    setAuth({ status: "signed-in", token, user })
  }

  async function handleLogout() {
    if (auth.status !== "signed-in" || loggingOut) return
    setLogoutError("")
    setLoggingOut(true)
    try {
      try {
        await logout(auth.token)
      } catch (error) {
        if (!(error instanceof ApiError && error.status === 401)) throw error
      }
      sessionStorage.removeItem(TOKEN_KEY)
      setAuth({ status: "signed-out" })
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Could not sign out. Please try again.")
    } finally {
      setLoggingOut(false)
    }
  }

  if (auth.status === "loading") {
    return (
      <main className="flex min-h-svh items-center justify-center" role="status">
        Checking your session...
      </main>
    )
  }

  if (auth.status === "error") {
    return (
      <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6">
        <p role="alert">{auth.message}</p>
        <Button
          onClick={() => {
            setAuth({ status: "loading" })
            setRetry((value) => value + 1)
          }}
        >
          Try again
        </Button>
      </main>
    )
  }

  if (auth.status === "signed-out") {
    return <LoginForm onLogin={handleLogin} />
  }

  const productHierarchyLevel = pathname.match(/\/product-hierarchy\/level(\d+)$/)?.[1]
  const pageTitle =
    pathname === "/sales-organizations/regions"
      ? "Region"
      : pathname === "/sales-organizations/entities"
        ? "Entity"
        : pathname === "/sales-organizations/branches"
          ? "Branch"
          : pathname === "/sales-order/customer/customer-titles"
            ? "Customer Title"
            : pathname === "/product-master/price-types"
              ? "Price Type"
              : pathname === "/product-master/model-products"
                ? "Model Product"
                : productHierarchyLevel
                  ? `Product Hierarchy Level ${productHierarchyLevel}`
                  : pathname.includes("/customer-types")
                    ? "Customer Type"
                    : pathname.includes("/customer-type-level2")
                      ? "Customer Type Level 2"
                      : pathname.includes("/customer-type-level3")
                        ? "Customer Type Level 3"
                        : pathname.includes("/customer-type-level4")
                          ? "Customer Type Level 4"
                          : pathname.includes("/customer-type-level5")
                            ? "Customer Type Level 5"
                            : pathname.includes("/customer-groups")
                              ? "Customer Group"
                              : pathname.includes("/customer-classifications")
                                ? "Customer Classification"
                                : pathname.includes("/customer-categories")
                                  ? "Customer Category"
                                  : pathname.includes("/customer-counter-types")
                                    ? "Customer Counter Type"
                                    : pathname.includes("/customer-districts")
                                      ? "Customer District"
                                      : pathname.includes("/customer-beats")
                                        ? "Customer Beat"
                                        : pathname.includes("/customer-sub-beats")
                                          ? "Customer Sub-Beat"
                                          : pathname.includes("/customer-industries")
                                            ? "Customer Industry"
                                            : pathname.includes("/customer-markets")
                                              ? "Customer Market"
                                              : pathname.includes("/customer-locations")
                                                ? "Customer Location"
                                                : pathname.includes("/customer-tops")
                                                  ? "Customer TOP"
                                                  : pathname === "/sales-order/employee/employee-levels"
                                                    ? "Employee Level"
                                                    : pathname === "/sales-order/employee/employees"
                                                      ? "Employee Master"
                                                      : pathname === "/sales-order/salesman/shipping-zones"
                                                        ? "Shipping Zone"
                                                        : pathname === "/sales-order/salesman/salesman-categories"
                                                          ? "Salesman Category"
                                                          : pathname === "/sales-order/salesman/salesman-groups"
                                                            ? "Salesman Group"
                                                            : pathname === "/sales-order/salesman/sim-types"
                                                              ? "SIM Type"
                                                              : pathname ===
                                                                  "/sales-order/salesman/salesman-operation-types"
                                                                ? "Saleman Operation Type"
                                                                : pathname === "/sales-order/vendor/vendor-types"
                                                                  ? "Vendor Type"
                                                                  : pathname === "/sales-order/vendor/vendor-categories"
                                                                    ? "Vendor Category"
                                                                    : pathname ===
                                                                        "/sales-order/vendor/vendor-classifications"
                                                                      ? "Vendor Classification"
                                                                      : pathname ===
                                                                          "/sales-order/expedisi/expedisi-masters"
                                                                        ? "Expedisi Master"
                                                                        : pathname ===
                                                                            "/general-master/user-master-group"
                                                                          ? "User Master Group"
                                                                          : pathname === "/tax-master/master-taxes"
                                                                            ? "Master Tax"
                                                                            : pathname ===
                                                                                "/tax-master/master-unit-taxes"
                                                                              ? "Master Unit Tax"
                                                                              : pathname === "/gl-master/account-types"
                                                                                ? "Account Type"
                                                                                : pathname ===
                                                                                    "/gl-master/system-usages"
                                                                                  ? "System Usage"
                                                                                  : pathname === "/gl-master/master-coa"
                                                                                    ? "Master COA"
                                                                                    : pathname ===
                                                                                        "/gl-master/address-book-types"
                                                                                      ? "Address Book Type"
                                                                                      : pathname ===
                                                                                          "/gl-master/address-books"
                                                                                        ? "Address Book"
                                                                                        : pathname ===
                                                                                            "/gl-master/cost-centers"
                                                                                          ? "Cost Center"
                                                                                          : pathname ===
                                                                                              "/gl-master/report-setups"
                                                                                            ? "Setup Parameter Report"
                                                                                            : pathname ===
                                                                                                "/so-master/invoice-types"
                                                                                              ? "Invoice Type"
                                                                                              : pathname ===
                                                                                                  "/so-master/sales-order-types"
                                                                                                ? "Sales Order Type"
                                                                                                : pathname ===
                                                                                                    "/so-master/reason-cancellations"
                                                                                                  ? "Reason Of Cancellation"
                                                                                                  : pathname ===
                                                                                                      "/ap-master/ap-types"
                                                                                                    ? "AP Type"
                                                                                                    : pathname ===
                                                                                                        "/ap-master/ap-invoice-types"
                                                                                                      ? "AP Invoice Type"
                                                                                                      : pathname ===
                                                                                                          "/cb-master/bank-groups"
                                                                                                        ? "Bank Group"
                                                                                                        : pathname ===
                                                                                                            "/cb-master/bank-types"
                                                                                                          ? "Bank Type"
                                                                                                          : pathname ===
                                                                                                              "/cb-master/voucher-types"
                                                                                                            ? "Voucher Type"
                                                                                                            : pathname ===
                                                                                                                "/cb-master/currencies"
                                                                                                              ? "Currency Master"
                                                                                                              : "Home"

  return (
    <SidebarProvider className="text-foreground">
      <AppSidebar user={auth.user} onLogout={() => void handleLogout()} />
      <SidebarInset>
        <header className="flex h-14 items-center gap-2 border-b bg-card px-3 sm:px-5">
          <SidebarTrigger />
          <nav className="flex min-w-0 items-center gap-1.5 text-sm" aria-label="Breadcrumb">
            {pathname.startsWith("/sales-organizations") ? (
              <>
                <span className="hidden text-muted-foreground sm:inline">General Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                <span className="hidden text-muted-foreground sm:inline">Sales Organization</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
              </>
            ) : pathname.startsWith("/sales-order") ? (
              <>
                <span className="hidden text-muted-foreground sm:inline">General Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                <span className="hidden text-muted-foreground sm:inline">Sales Order</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                <span className="hidden text-muted-foreground sm:inline">
                  {pathname.startsWith("/sales-order/employee")
                    ? "Employee"
                    : pathname.startsWith("/sales-order/salesman")
                      ? "Salesman"
                      : pathname.startsWith("/sales-order/vendor")
                        ? "Vendor"
                        : pathname.startsWith("/sales-order/expedisi")
                          ? "Expedisi"
                          : "Customer"}
                </span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
              </>
            ) : pathname.startsWith("/product-master") ? (
              <>
                <span className="hidden text-muted-foreground sm:inline">General Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                <span className="hidden text-muted-foreground sm:inline">Product Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                {pathname.includes("/product-hierarchy/level") ? (
                  <>
                    <span className="hidden text-muted-foreground sm:inline">Product Hierarchy</span>
                    <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                  </>
                ) : null}
              </>
            ) : pathname.startsWith("/tax-master") ? (
              <>
                <span className="hidden text-muted-foreground sm:inline">General Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                <span className="hidden text-muted-foreground sm:inline">Tax Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
              </>
            ) : pathname.startsWith("/gl-master") ? (
              <>
                <span className="hidden text-muted-foreground sm:inline">General Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                <span className="hidden text-muted-foreground sm:inline">GL Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
              </>
            ) : pathname.startsWith("/cb-master") ? (
              <>
                <span className="hidden text-muted-foreground sm:inline">General Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                <span className="hidden text-muted-foreground sm:inline">CB Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
              </>
            ) : (
              <span className="hidden text-muted-foreground sm:inline">Workspace</span>
            )}
            <span className="truncate font-medium">{pageTitle}</span>
          </nav>
          <div className="ml-auto flex items-center">
            <ThemeToggle />
          </div>
        </header>
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 sm:px-8 sm:py-12">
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
                      Welcome back, {auth.user.name}
                    </h1>
                    <p className="text-base leading-relaxed text-muted-foreground">
                      You are signed in as {auth.user.email}.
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
                          <dd className="break-words font-medium">{auth.user.name}</dd>
                        </div>
                        <div className="flex min-w-0 flex-col gap-2">
                          <dt className="text-muted-foreground">Email</dt>
                          <dd className="break-words font-medium">{auth.user.email}</dd>
                        </div>
                      </dl>
                    </CardContent>
                  </Card>
                </>
              }
            />
          </Routes>
          {loggingOut ? <p role="status">Signing out...</p> : null}
          {logoutError ? (
            <p role="alert" className="rounded-md bg-destructive-background px-4 py-3 text-sm text-destructive">
              {logoutError}
            </p>
          ) : null}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default App
