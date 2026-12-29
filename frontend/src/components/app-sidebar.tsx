import type { ComponentType } from "react"
import {
  BadgeDollarSignIcon,
  Building2Icon,
  BanknoteIcon,
  LandmarkIcon,
  ChevronRightIcon,
  CircleUserRoundIcon,
  HouseIcon,
  Layers3Icon,
  MapPinIcon,
  OrbitIcon,
  ReceiptTextIcon,
  RulerIcon,
  SlidersHorizontalIcon,
  StoreIcon,
  TicketIcon,
  UserRoundIcon,
  UsersRoundIcon,
} from "lucide-react"
import { Link, useLocation } from "react-router-dom"

import { NavUser } from "@/components/nav-user"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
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
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import type { User } from "@/lib/auth"

type MenuLeaf = {
  title: string
  url: string
  icon: ComponentType
}

type MenuBranch = {
  title: string
  children: Array<MenuBranch | MenuLeaf>
  defaultOpen?: boolean
}

function isMenuBranch(item: MenuBranch | MenuLeaf): item is MenuBranch {
  return "children" in item
}

function NavigationBranch({
  item,
  pathname,
  nested = false,
}: {
  item: MenuBranch
  pathname: string
  nested?: boolean
}) {
  const hasActiveChild = (children: Array<MenuBranch | MenuLeaf>): boolean =>
    children.some((child) => (isMenuBranch(child) ? hasActiveChild(child.children) : pathname === child.url))

  const isOpen = item.defaultOpen || hasActiveChild(item.children)

  return (
    <Collapsible
      defaultOpen={isOpen}
      className="group/navigation"
      render={nested ? <SidebarMenuSubItem /> : <SidebarMenuItem />}
    >
      {nested ? (
        <CollapsibleTrigger
          render={
            <SidebarMenuSubButton
              render={<button type="button" />}
              isActive={hasActiveChild(item.children)}
              size="sm"
              className="w-full justify-start group-data-[collapsible=icon]:hidden"
            />
          }
        >
          <span className="truncate">{item.title}</span>
          <ChevronRightIcon className="ml-auto size-3.5 shrink-0 transition-transform duration-200 group-data-open/navigation:rotate-90 group-data-[collapsible=icon]:hidden" />
        </CollapsibleTrigger>
      ) : (
        <CollapsibleTrigger
          render={
            <SidebarMenuButton
              tooltip={item.title}
              className="h-8 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden"
            />
          }
        >
          <span className="truncate">{item.title}</span>
          <ChevronRightIcon className="ml-auto size-3.5 shrink-0 transition-transform duration-200 group-data-open/navigation:rotate-90 group-data-[collapsible=icon]:hidden" />
        </CollapsibleTrigger>
      )}
      <CollapsibleContent className="group-data-[collapsible=icon]:hidden">
        <SidebarMenuSub>
          {item.children.map((child) =>
            isMenuBranch(child) ? (
              <NavigationBranch key={child.title} item={child} pathname={pathname} nested />
            ) : (
              <SidebarMenuSubItem key={child.url}>
                <SidebarMenuSubButton isActive={pathname === child.url} render={<Link to={child.url} />} size="sm">
                  <child.icon />
                  <span>{child.title}</span>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ),
          )}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  )
}

export function AppSidebar({ user, onLogout }: { user: User; onLogout: () => void }) {
  const { pathname } = useLocation()

  const salesOrganization: MenuBranch = {
    title: "Sales Organization",
    defaultOpen: pathname.startsWith("/sales-organizations"),
    children: [
      { title: "Region", url: "/sales-organizations/regions", icon: MapPinIcon },
      { title: "Entity", url: "/sales-organizations/entities", icon: Building2Icon },
      { title: "Branch", url: "/sales-organizations/branches", icon: StoreIcon },
    ],
  }

  const customer: MenuBranch = {
    title: "Customer",
    defaultOpen: pathname.startsWith("/sales-order/customer"),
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
    defaultOpen: pathname.startsWith("/sales-order/employee"),
    children: [
      { title: "Employee Level", url: "/sales-order/employee/employee-levels", icon: Layers3Icon },
      { title: "Employee Master", url: "/sales-order/employee/employees", icon: CircleUserRoundIcon },
    ],
  }

  const salesman: MenuBranch = {
    title: "Salesman",
    defaultOpen: pathname.startsWith("/sales-order/salesman"),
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
    defaultOpen: pathname.startsWith("/sales-order/vendor"),
    children: [
      { title: "Vendor Type", url: "/sales-order/vendor/vendor-types", icon: Layers3Icon },
      { title: "Vendor Category", url: "/sales-order/vendor/vendor-categories", icon: CircleUserRoundIcon },
      { title: "Vendor Classification", url: "/sales-order/vendor/vendor-classifications", icon: Building2Icon },
      { title: "Vendor Master", url: "/sales-order/vendor/vendor-masters", icon: Building2Icon },
    ],
  }

  const expedisi: MenuBranch = {
    title: "Expedisi",
    defaultOpen: pathname.startsWith("/sales-order/expedisi"),
    children: [{ title: "Expedisi Master", url: "/sales-order/expedisi/expedisi-masters", icon: Building2Icon }],
  }

  const salesOrder: MenuBranch = {
    title: "Sales Order",
    defaultOpen: pathname.startsWith("/sales-order"),
    children: [customer, employee, salesman, vendor, expedisi],
  }

  const inventoryMaster: MenuBranch = {
    title: "Inventory Master",
    defaultOpen: pathname.startsWith("/inventory-master"),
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
    defaultOpen: pathname.startsWith("/product-master"),
    children: [
      { title: "Model Product", url: "/product-master/model-products", icon: Layers3Icon },
      { title: "Price Type", url: "/product-master/price-types", icon: BadgeDollarSignIcon },
      { title: "UOM Master", url: "/product-master/uom-masters", icon: RulerIcon },
      {
        title: "Product Hierarchy",
        defaultOpen: pathname.startsWith("/product-master/product-hierarchy"),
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
    defaultOpen: pathname.startsWith("/tax-master"),
    children: [
      { title: "Master Tax", url: "/tax-master/master-taxes", icon: ReceiptTextIcon },
      { title: "Master Unit Tax", url: "/tax-master/master-unit-taxes", icon: RulerIcon },
      { title: "Parameter Tipe Tax", url: "/tax-master/tax-types", icon: ReceiptTextIcon },
    ],
  }

  const soMaster: MenuBranch = {
    title: "SO Master",
    defaultOpen: pathname.startsWith("/so-master"),
    children: [
      { title: "Invoice Type", url: "/so-master/invoice-types", icon: ReceiptTextIcon },
      { title: "Sales Order Type", url: "/so-master/sales-order-types", icon: ReceiptTextIcon },
      { title: "Reason Of Cancellation", url: "/so-master/reason-cancellations", icon: ReceiptTextIcon },
    ],
  }

  const glMaster: MenuBranch = {
    title: "GL Master",
    defaultOpen: pathname.startsWith("/gl-master"),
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
    defaultOpen: pathname.startsWith("/ap-master"),
    children: [
      { title: "AP Type", url: "/ap-master/ap-types", icon: ReceiptTextIcon },
      { title: "AP Invoice Type", url: "/ap-master/ap-invoice-types", icon: ReceiptTextIcon },
    ],
  }

  const arMaster: MenuBranch = {
    title: "AR Master",
    defaultOpen: pathname.startsWith("/ar-master"),
    children: [
      { title: "AR General Parameter", url: "/ar-master/general-parameters", icon: SlidersHorizontalIcon },
      { title: "Biaya Materai", url: "/ar-master/materai", icon: ReceiptTextIcon },
      { title: "AR Type", url: "/ar-master/ar-types", icon: Layers3Icon },
      { title: "Master AR Payment", url: "/ar-master/ar-payments", icon: ReceiptTextIcon },
    ],
  }

  const poMaster: MenuBranch = {
    title: "PO Master",
    defaultOpen: pathname.startsWith("/po-master"),
    children: [
      { title: "Purchase Order Type", url: "/po-master/purchase-order-types", icon: ReceiptTextIcon },
      { title: "Purchase Requisition Type", url: "/po-master/purchase-requisition-types", icon: ReceiptTextIcon },
      { title: "PO Return Order Type", url: "/po-master/po-return-types", icon: ReceiptTextIcon },
    ],
  }

  const cbMaster: MenuBranch = {
    title: "CB Master",
    defaultOpen: pathname.startsWith("/cb-master"),
    children: [
      { title: "Bank Group", url: "/cb-master/bank-groups", icon: LandmarkIcon },
      { title: "Bank Type", url: "/cb-master/bank-types", icon: Building2Icon },
      { title: "Voucher Type", url: "/cb-master/voucher-types", icon: TicketIcon },
      { title: "Currency Master", url: "/cb-master/currencies", icon: BanknoteIcon },
    ],
  }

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
      <SidebarContent className="gap-1 px-1 py-2 group-data-[collapsible=icon]:px-0">
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 text-[11px] font-medium group-data-[collapsible=icon]:hidden">
            Workspace
          </SidebarGroupLabel>
          <SidebarMenu className="gap-0.5">
            <SidebarMenuItem>
              <SidebarMenuButton isActive={pathname === "/"} render={<Link to="/" />} tooltip="Home" className="h-9">
                <HouseIcon />
                <span>Home</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup className="pt-1">
          <SidebarGroupLabel className="px-2 text-[11px] font-medium group-data-[collapsible=icon]:hidden">
            General Master
          </SidebarGroupLabel>
          <SidebarMenu className="gap-0.5">
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={pathname === "/general-master/user-master-group"}
                render={<Link to="/general-master/user-master-group" />}
                tooltip="User Master Group"
                className="h-8 text-xs"
              >
                <UsersRoundIcon />
                <span>User Master Group</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <NavigationBranch item={salesOrganization} pathname={pathname} />
            <NavigationBranch item={salesOrder} pathname={pathname} />
            <NavigationBranch item={inventoryMaster} pathname={pathname} />
            <NavigationBranch item={productMaster} pathname={pathname} />
            <NavigationBranch item={taxMaster} pathname={pathname} />
            <NavigationBranch item={glMaster} pathname={pathname} />
            <NavigationBranch item={soMaster} pathname={pathname} />
            <NavigationBranch item={apMaster} pathname={pathname} />
            <NavigationBranch item={arMaster} pathname={pathname} />
            <NavigationBranch item={poMaster} pathname={pathname} />
            <NavigationBranch item={cbMaster} pathname={pathname} />
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} onLogout={onLogout} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
