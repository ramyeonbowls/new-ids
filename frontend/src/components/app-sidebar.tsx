import type { ComponentType } from "react"
import {
  BadgeDollarSignIcon,
  Building2Icon,
  ChevronRightIcon,
  CircleUserRoundIcon,
  HouseIcon,
  Layers3Icon,
  MapPinIcon,
  OrbitIcon,
  StoreIcon,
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
  depth = 0,
}: {
  item: MenuBranch
  pathname: string
  depth?: number
}) {
  const hasActiveChild = (children: Array<MenuBranch | MenuLeaf>): boolean =>
    children.some((child) => (isMenuBranch(child) ? hasActiveChild(child.children) : pathname === child.url))

  const isOpen = item.defaultOpen || hasActiveChild(item.children)

  return (
    <Collapsible defaultOpen={isOpen} className="group/navigation">
      <SidebarMenuItem>
        <CollapsibleTrigger
          className={[
            "flex h-8 w-full items-center gap-2 rounded-md text-xs font-medium text-muted-foreground",
            "group-data-[collapsible=icon]:hidden",
            depth === 0 ? "px-3" : depth === 1 ? "pl-6 pr-3" : "pl-9 pr-3",
          ].join(" ")}
        >
          {depth > 0 ? <span className="size-1 shrink-0 rounded-full bg-sidebar-border" /> : null}
          <span className="truncate">{item.title}</span>
          <ChevronRightIcon className="ml-auto size-3.5 shrink-0 transition-transform duration-200 group-data-open/navigation:rotate-90" />
        </CollapsibleTrigger>
      </SidebarMenuItem>
      <CollapsibleContent className="group-data-[collapsible=icon]:hidden">
        <SidebarMenu className="gap-0.5">
          {item.children.map((child) =>
            isMenuBranch(child) ? (
              <SidebarMenuItem key={child.title}>
                <NavigationBranch item={child} pathname={pathname} depth={depth + 1} />
              </SidebarMenuItem>
            ) : (
              <SidebarMenuItem key={child.url}>
                <SidebarMenuButton
                  isActive={pathname === child.url}
                  render={<Link to={child.url} />}
                  tooltip={child.title}
                  className={[
                    "h-7 text-xs",
                    depth === 0 ? "pl-6" : depth === 1 ? "pl-9" : "pl-12",
                  ].join(" ")}
                >
                  <child.icon />
                  <span>{child.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ),
          )}
        </SidebarMenu>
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
      { title: "Customer Title", url: "/sales-order/customer/customer-titles", icon: UserRoundIcon },
      { title: "Customer Type", url: "/sales-order/customer/customer-types", icon: CircleUserRoundIcon },
      { title: "Customer Type Level 2", url: "/sales-order/customer/customer-type-level2", icon: Layers3Icon },
      { title: "Customer Type Level 3", url: "/sales-order/customer/customer-type-level3", icon: Layers3Icon },
      { title: "Customer Type Level 4", url: "/sales-order/customer/customer-type-level4", icon: Layers3Icon },
      { title: "Customer Type Level 5", url: "/sales-order/customer/customer-type-level5", icon: Layers3Icon },
      { title: "Customer Group", url: "/sales-order/customer/customer-groups", icon: UsersRoundIcon },
      { title: "Customer Classification", url: "/sales-order/customer/customer-classifications", icon: Building2Icon },
      { title: "Customer Category", url: "/sales-order/customer/customer-categories", icon: StoreIcon },
      { title: "Customer Counter Type", url: "/sales-order/customer/customer-counter-types", icon: BadgeDollarSignIcon },
      { title: "Customer District", url: "/sales-order/customer/customer-districts", icon: MapPinIcon },
      { title: "Customer Beat", url: "/sales-order/customer/customer-beats", icon: Layers3Icon },
      { title: "Customer Sub-Beat", url: "/sales-order/customer/customer-sub-beats", icon: MapPinIcon },
    ],
  }

  const salesOrder: MenuBranch = {
    title: "Sales Order",
    defaultOpen: pathname.startsWith("/sales-order"),
    children: [customer],
  }

  const productMaster: MenuBranch = {
    title: "Product Master",
    defaultOpen: pathname.startsWith("/product-master"),
    children: [{ title: "Price Type", url: "/product-master/price-types", icon: BadgeDollarSignIcon }],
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
            <NavigationBranch item={salesOrganization} pathname={pathname} />
            <NavigationBranch item={salesOrder} pathname={pathname} />
            <NavigationBranch item={productMaster} pathname={pathname} />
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
