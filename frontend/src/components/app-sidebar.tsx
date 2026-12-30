import { useEffect, useRef, useState, type ComponentType } from "react"
import {
  BadgeDollarSignIcon,
  Building2Icon,
  BanknoteIcon,
  LandmarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleUserRoundIcon,
  HouseIcon,
  Layers3Icon,
  MapPinIcon,
  OrbitIcon,
  ReceiptTextIcon,
  RulerIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  StoreIcon,
  TicketIcon,
  UserRoundIcon,
  UsersRoundIcon,
  BookOpenIcon,
  BoxesIcon,
  ClipboardListIcon,
  DatabaseIcon,
  PackageIcon,
  ShoppingCartIcon,
  WalletIcon,
  WarehouseIcon,
} from "lucide-react"
import { Link, useLocation, useNavigate } from "react-router-dom"

import { NavUser } from "@/components/nav-user"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import type { User } from "@/lib/auth"

type MenuLeaf = {
  title: string
  url: string
  icon: ComponentType
}

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent)

type MenuBranch = {
  title: string
  children: MenuItem[]
  icon?: ComponentType
}

type MenuItem = MenuBranch | MenuLeaf

function isMenuBranch(item: MenuItem): item is MenuBranch {
  return "children" in item
}

// Branches leading to the page at `pathname`, outermost first.
function findTrail(items: MenuItem[], pathname: string): MenuBranch[] | null {
  for (const item of items) {
    if (!isMenuBranch(item)) {
      if (item.url === pathname) return []
      continue
    }
    const trail = findTrail(item.children, pathname)
    if (trail) return [item, ...trail]
  }
  return null
}

function flattenPages(items: MenuItem[], parents: string[] = []): Array<MenuLeaf & { parents: string[] }> {
  return items.flatMap((item) =>
    isMenuBranch(item) ? flattenPages(item.children, [...parents, item.title]) : [{ ...item, parents }],
  )
}

export function AppSidebar({ user, onLogout }: { user: User; onLogout: () => void }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { state, isMobile, setOpen, setOpenMobile } = useSidebar()
  const collapsed = state === "collapsed" && !isMobile

  const salesOrganization: MenuBranch = {
    title: "Sales Organization",
    icon: Building2Icon,
    children: [
      { title: "Region", url: "/sales-organizations/regions", icon: MapPinIcon },
      { title: "Entity", url: "/sales-organizations/entities", icon: Building2Icon },
      { title: "Branch", url: "/sales-organizations/branches", icon: StoreIcon },
    ],
  }

  const customer: MenuBranch = {
    title: "Customer",
    children: [
      { title: "Customer Master", url: "/sales-order/customer/customer-masters", icon: UsersRoundIcon },
      { title: "Customer Title", url: "/sales-order/customer/customer-titles", icon: UserRoundIcon },
      { title: "Customer Type", url: "/sales-order/customer/customer-types", icon: CircleUserRoundIcon },
      { title: "Customer Type Level 2", url: "/sales-order/customer/customer-type-level2", icon: Layers3Icon },
      { title: "Customer Type Level 3", url: "/sales-order/customer/customer-type-level3", icon: Layers3Icon },
      { title: "Customer Type Level 4", url: "/sales-order/customer/customer-type-level4", icon: Layers3Icon },
      { title: "Customer Type Level 5", url: "/sales-order/customer/customer-type-level5", icon: Layers3Icon },
      { title: "Customer Group", url: "/sales-order/customer/customer-groups", icon: UsersRoundIcon },
      { title: "Customer Classification", url: "/sales-order/customer/customer-classifications", icon: Building2Icon },
      { title: "Customer Category", url: "/sales-order/customer/customer-categories", icon: StoreIcon },
      {
        title: "Customer Counter Type",
        url: "/sales-order/customer/customer-counter-types",
        icon: BadgeDollarSignIcon,
      },
      { title: "Customer District", url: "/sales-order/customer/customer-districts", icon: MapPinIcon },
      { title: "Customer Beat", url: "/sales-order/customer/customer-beats", icon: Layers3Icon },
      { title: "Customer Sub-Beat", url: "/sales-order/customer/customer-sub-beats", icon: MapPinIcon },
      { title: "Customer Industry", url: "/sales-order/customer/customer-industries", icon: Building2Icon },
      { title: "Customer Market", url: "/sales-order/customer/customer-markets", icon: StoreIcon },
      { title: "Customer Location", url: "/sales-order/customer/customer-locations", icon: MapPinIcon },
      { title: "Customer TOP", url: "/sales-order/customer/customer-tops", icon: BadgeDollarSignIcon },
    ],
  }

  const employee: MenuBranch = {
    title: "Employee",
    children: [
      { title: "Employee Level", url: "/sales-order/employee/employee-levels", icon: Layers3Icon },
      { title: "Employee Master", url: "/sales-order/employee/employees", icon: CircleUserRoundIcon },
    ],
  }

  const salesman: MenuBranch = {
    title: "Salesman",
    children: [
      { title: "Shipping Zone", url: "/sales-order/salesman/shipping-zones", icon: MapPinIcon },
      { title: "Salesman Category", url: "/sales-order/salesman/salesman-categories", icon: Layers3Icon },
      { title: "Salesman Group", url: "/sales-order/salesman/salesman-groups", icon: UsersRoundIcon },
      { title: "SIM Type", url: "/sales-order/salesman/sim-types", icon: CircleUserRoundIcon },
      { title: "Saleman Operation Type", url: "/sales-order/salesman/salesman-operation-types", icon: Layers3Icon },
      { title: "Salesman Master", url: "/sales-order/salesman/salesman-masters", icon: CircleUserRoundIcon },
    ],
  }

  const vendor: MenuBranch = {
    title: "Vendor",
    children: [
      { title: "Vendor Type", url: "/sales-order/vendor/vendor-types", icon: Layers3Icon },
      { title: "Vendor Category", url: "/sales-order/vendor/vendor-categories", icon: CircleUserRoundIcon },
      { title: "Vendor Classification", url: "/sales-order/vendor/vendor-classifications", icon: Building2Icon },
      { title: "Vendor Master", url: "/sales-order/vendor/vendor-masters", icon: Building2Icon },
      { title: "Lead Time Master", url: "/sales-order/vendor/lead-time-masters", icon: Building2Icon },
      { title: "Vendor Mapping To Branch", url: "/sales-order/vendor/vendor-branch-mappings", icon: MapPinIcon },
    ],
  }

  const expedisi: MenuBranch = {
    title: "Expedisi",
    children: [{ title: "Expedisi Master", url: "/sales-order/expedisi/expedisi-masters", icon: Building2Icon }],
  }

  const salesOrder: MenuBranch = {
    title: "Sales Order",
    icon: ShoppingCartIcon,
    children: [customer, employee, salesman, vendor, expedisi],
  }

  const inventoryMaster: MenuBranch = {
    title: "Inventory Master",
    icon: WarehouseIcon,
    children: [
      { title: "Inventory Transaction Type", url: "/inventory-master/inventory-transaction-types", icon: Layers3Icon },
      { title: "Inventory Transfer Type", url: "/inventory-master/inventory-transfer-types", icon: Layers3Icon },
      { title: "Warehouse Type", url: "/inventory-master/warehouse-types", icon: StoreIcon },
      { title: "Warehouse Master", url: "/inventory-master/warehouse-masters", icon: Building2Icon },
      { title: "Warehouse Security", url: "/inventory-master/warehouse-securities", icon: Building2Icon },
    ],
  }

  const productMaster: MenuBranch = {
    title: "Product Master",
    icon: PackageIcon,
    children: [
      { title: "Product Master", url: "/product-master/product-masters", icon: PackageIcon },
      { title: "Pack Type", url: "/product-master/pack-types", icon: Layers3Icon },
      { title: "Pack Size", url: "/product-master/pack-sizes", icon: RulerIcon },
      { title: "Season", url: "/product-master/seasons", icon: Layers3Icon },
      { title: "Model Product", url: "/product-master/model-products", icon: Layers3Icon },
      { title: "Price Type", url: "/product-master/price-types", icon: BadgeDollarSignIcon },
      { title: "UOM Master", url: "/product-master/uom-masters", icon: RulerIcon },
      {
        title: "Product Hierarchy",
        children: [
          { title: "Level 1", url: "/product-master/product-hierarchy/level1", icon: Layers3Icon },
          { title: "Level 2", url: "/product-master/product-hierarchy/level2", icon: Layers3Icon },
          { title: "Level 3", url: "/product-master/product-hierarchy/level3", icon: Layers3Icon },
          { title: "Level 4", url: "/product-master/product-hierarchy/level4", icon: Layers3Icon },
          { title: "Level 5", url: "/product-master/product-hierarchy/level5", icon: Layers3Icon },
          { title: "Level 6", url: "/product-master/product-hierarchy/level6", icon: Layers3Icon },
          { title: "Level 7", url: "/product-master/product-hierarchy/level7", icon: Layers3Icon },
          { title: "Level 8", url: "/product-master/product-hierarchy/level8", icon: Layers3Icon },
          { title: "Level 9", url: "/product-master/product-hierarchy/level9", icon: Layers3Icon },
          { title: "Level 10", url: "/product-master/product-hierarchy/level10", icon: Layers3Icon },
          { title: "Level 11", url: "/product-master/product-hierarchy/level11", icon: Layers3Icon },
          { title: "Level 12", url: "/product-master/product-hierarchy/level12", icon: Layers3Icon },
        ],
      },
    ],
  }

  const taxMaster: MenuBranch = {
    title: "Tax Master",
    icon: ReceiptTextIcon,
    children: [
      { title: "Master Tax", url: "/tax-master/master-taxes", icon: ReceiptTextIcon },
      { title: "Master Unit Tax", url: "/tax-master/master-unit-taxes", icon: RulerIcon },
      { title: "Parameter Tipe Tax", url: "/tax-master/tax-types", icon: ReceiptTextIcon },
    ],
  }

  const soMaster: MenuBranch = {
    title: "SO Master",
    icon: TicketIcon,
    children: [
      { title: "Invoice Type", url: "/so-master/invoice-types", icon: ReceiptTextIcon },
      { title: "Sales Order Type", url: "/so-master/sales-order-types", icon: ReceiptTextIcon },
      { title: "Reason Of Cancellation", url: "/so-master/reason-cancellations", icon: ReceiptTextIcon },
    ],
  }

  const glMaster: MenuBranch = {
    title: "GL Master",
    icon: BookOpenIcon,
    children: [
      { title: "Account Type", url: "/gl-master/account-types", icon: Layers3Icon },
      { title: "System Usage", url: "/gl-master/system-usages", icon: RulerIcon },
      { title: "Journal Type", url: "/gl-master/journal-types", icon: ReceiptTextIcon },
      { title: "Batch Source", url: "/gl-master/batch-sources", icon: Layers3Icon },
      { title: "Master COA", url: "/gl-master/master-coa", icon: Building2Icon },
      { title: "Address Book Type", url: "/gl-master/address-book-types", icon: Layers3Icon },
      { title: "Address Book", url: "/gl-master/address-books", icon: Building2Icon },
      { title: "Cost Center", url: "/gl-master/cost-centers", icon: Building2Icon },
      { title: "Setup Parameter Report", url: "/gl-master/report-setups", icon: SlidersHorizontalIcon },
    ],
  }

  const apMaster: MenuBranch = {
    title: "AP Master",
    icon: WalletIcon,
    children: [
      { title: "AP Type", url: "/ap-master/ap-types", icon: ReceiptTextIcon },
      { title: "AP Invoice Type", url: "/ap-master/ap-invoice-types", icon: ReceiptTextIcon },
    ],
  }

  const arMaster: MenuBranch = {
    title: "AR Master",
    icon: BadgeDollarSignIcon,
    children: [
      { title: "AR General Parameter", url: "/ar-master/general-parameters", icon: SlidersHorizontalIcon },
      { title: "Biaya Materai", url: "/ar-master/materai", icon: ReceiptTextIcon },
      { title: "AR Type", url: "/ar-master/ar-types", icon: Layers3Icon },
      { title: "Master AR Payment", url: "/ar-master/ar-payments", icon: ReceiptTextIcon },
    ],
  }

  const poMaster: MenuBranch = {
    title: "PO Master",
    icon: StoreIcon,
    children: [
      { title: "Purchase Order Type", url: "/po-master/purchase-order-types", icon: ReceiptTextIcon },
      { title: "Purchase Requisition Type", url: "/po-master/purchase-requisition-types", icon: ReceiptTextIcon },
      { title: "PO Return Order Type", url: "/po-master/po-return-types", icon: ReceiptTextIcon },
    ],
  }

  const cbMaster: MenuBranch = {
    title: "CB Master",
    icon: LandmarkIcon,
    children: [
      { title: "Bank Group", url: "/cb-master/bank-groups", icon: LandmarkIcon },
      { title: "Bank Type", url: "/cb-master/bank-types", icon: Building2Icon },
      { title: "Voucher Type", url: "/cb-master/voucher-types", icon: TicketIcon },
      { title: "Currency Master", url: "/cb-master/currencies", icon: BanknoteIcon },
    ],
  }

  const home: MenuLeaf = { title: "Home", url: "/", icon: HouseIcon }
  const modules: MenuBranch[] = [
    {
      title: "General Master",
      icon: DatabaseIcon,
      children: [
        { title: "User Master Group", url: "/general-master/user-master-group", icon: UsersRoundIcon },
        salesOrganization,
        salesOrder,
        inventoryMaster,
        productMaster,
        taxMaster,
        glMaster,
        soMaster,
        apMaster,
        arMaster,
        poMaster,
        cbMaster,
      ],
    },
    // No pages yet; add them to `children` as they are built.
    { title: "Inventory", icon: BoxesIcon, children: [] },
    { title: "Purchase Order", icon: ClipboardListIcon, children: [] },
  ]

  const activeTitles = (findTrail(modules, pathname) ?? []).map((branch) => branch.title)
  const [nav, setNav] = useState({ pathname, titles: activeTitles, back: false })
  const [query, setQuery] = useState("")
  const searchRef = useRef<HTMLInputElement>(null)

  // Follow the current page whenever the route changes.
  if (nav.pathname !== pathname) {
    setNav({ pathname, titles: activeTitles, back: false })
    setQuery("")
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return
      event.preventDefault()
      if (isMobile) setOpenMobile(true)
      else setOpen(true)
      // Wait for the sidebar to mount or expand before focusing.
      setTimeout(() => searchRef.current?.focus(), 100)
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isMobile, setOpen, setOpenMobile])

  // Resolve the drill-down path; the collapsed icon rail always shows level 1.
  const trail: MenuBranch[] = []
  let items: MenuItem[] = modules
  for (const title of collapsed ? [] : nav.titles) {
    const branch = items.find((item): item is MenuBranch => isMenuBranch(item) && item.title === title)
    if (!branch) break
    trail.push(branch)
    items = branch.children
  }
  const current = trail.at(-1)

  const search = collapsed ? "" : query.trim().toLowerCase()
  const results = search
    ? flattenPages([home, ...modules]).filter((page) =>
        [...page.parents, page.title].join(" ").toLowerCase().includes(search),
      )
    : []

  function goTo(titles: string[], back = false) {
    setNav({ pathname, titles, back })
  }

  function selectPage() {
    setQuery("")
    setOpenMobile(false)
  }

  function renderItem(item: MenuItem, parents?: string[]) {
    if (isMenuBranch(item)) {
      return (
        <SidebarMenuItem key={item.title}>
          <SidebarMenuButton
            tooltip={item.title}
            isActive={activeTitles[trail.length] === item.title}
            onClick={() => {
              if (collapsed) setOpen(true)
              goTo([...trail.map((branch) => branch.title), item.title])
            }}
            className="h-9"
          >
            {item.icon ? <item.icon /> : null}
            <span>{item.title}</span>
            <ChevronRightIcon className="ml-auto text-muted-foreground group-data-[collapsible=icon]:hidden" />
          </SidebarMenuButton>
        </SidebarMenuItem>
      )
    }

    return (
      <SidebarMenuItem key={item.url}>
        <SidebarMenuButton
          tooltip={item.title}
          isActive={pathname === item.url}
          render={<Link to={item.url} />}
          onClick={selectPage}
          className={parents?.length ? "h-auto py-1.5" : "h-9"}
        >
          <item.icon />
          {parents?.length ? (
            <span className="grid min-w-0">
              <span className="truncate">{item.title}</span>
              <span className="truncate text-[11px] text-muted-foreground">{parents.join(" / ")}</span>
            </span>
          ) : (
            <span>{item.title}</span>
          )}
        </SidebarMenuButton>
      </SidebarMenuItem>
    )
  }

  const groupLabel = "px-2 text-[11px] font-medium group-data-[collapsible=icon]:hidden"

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 justify-center border-b border-sidebar-border px-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link to="/" />} className="px-2">
              <OrbitIcon className="group-data-[collapsible=icon]:mx-auto" />
              <span className="group-data-[collapsible=icon]:hidden text-base font-semibold tracking-tight">IDS</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <div className="px-3 pt-3 group-data-[collapsible=icon]:hidden">
        <InputGroup className="bg-input-background">
          <InputGroupInput
            ref={searchRef}
            type="search"
            aria-label="Search menu"
            placeholder="Search..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setQuery("")
              if (event.key === "Enter" && results[0]) {
                navigate(results[0].url)
                selectPage()
              }
            }}
          />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupAddon align="inline-end">
            <KbdGroup>
              <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
          </InputGroupAddon>
        </InputGroup>
      </div>
      <SidebarContent className="gap-1 overflow-x-hidden px-1 py-2 group-data-[collapsible=icon]:px-0">
        {search ? (
          <SidebarGroup>
            <SidebarGroupLabel className={groupLabel}>Search results</SidebarGroupLabel>
            {results.length ? (
              <SidebarMenu className="gap-0.5">{results.map((page) => renderItem(page, page.parents))}</SidebarMenu>
            ) : (
              <p className="px-2 text-xs text-muted-foreground">No menu found.</p>
            )}
          </SidebarGroup>
        ) : (
          <div
            key={trail.map((branch) => branch.title).join("/")}
            className={`animate-in duration-200 fade-in motion-reduce:animate-none ${nav.back ? "slide-in-from-left-8" : "slide-in-from-right-8"}`}
          >
            {current ? (
              <SidebarGroup>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={() =>
                        goTo(
                          trail.slice(0, -1).map((branch) => branch.title),
                          true,
                        )
                      }
                      className="h-9 text-muted-foreground"
                    >
                      <ChevronLeftIcon />
                      <span>Back</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
                {trail.length > 1 ? (
                  <nav aria-label="Menu path" className="flex flex-wrap gap-1 px-2 text-[11px] text-muted-foreground">
                    {trail.slice(0, -1).map((branch, index) => (
                      <button
                        key={branch.title}
                        type="button"
                        className="hover:text-sidebar-foreground hover:underline"
                        onClick={() =>
                          goTo(
                            trail.slice(0, index + 1).map((item) => item.title),
                            true,
                          )
                        }
                      >
                        {branch.title} /
                      </button>
                    ))}
                  </nav>
                ) : null}
                <SidebarGroupLabel className="px-2 text-sm font-semibold text-sidebar-foreground">
                  {current.title}
                </SidebarGroupLabel>
                <SidebarMenu className="gap-0.5">{items.map((item) => renderItem(item))}</SidebarMenu>
                {items.length ? null : <p className="px-2 text-xs text-muted-foreground">No menu yet.</p>}
              </SidebarGroup>
            ) : (
              <>
                <SidebarGroup>
                  <SidebarGroupLabel className={groupLabel}>Workspace</SidebarGroupLabel>
                  <SidebarMenu className="gap-0.5">{renderItem(home)}</SidebarMenu>
                </SidebarGroup>
                <SidebarGroup className="pt-1">
                  <SidebarGroupLabel className={groupLabel}>Modules</SidebarGroupLabel>
                  <SidebarMenu className="gap-0.5">{items.map((item) => renderItem(item))}</SidebarMenu>
                </SidebarGroup>
              </>
            )}
          </div>
        )}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} onLogout={onLogout} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
