import {
  BadgeDollarSignIcon,
  Building2Icon,
  ChevronRightIcon,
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

export function AppSidebar({ user, onLogout }: { user: User; onLogout: () => void }) {
  const { pathname } = useLocation()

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
      <SidebarContent className="gap-1 px-1 py-2">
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
          <Collapsible defaultOpen={pathname.startsWith("/sales-organizations")} className="group/sales-org">
            <SidebarMenuItem>
              <CollapsibleTrigger className="flex h-8 w-full items-center gap-2 rounded-md px-3 text-xs font-medium text-muted-foreground group-data-[collapsible=icon]:hidden">
                Sales Organization
                <ChevronRightIcon className="ml-auto transition-transform group-data-open/sales-org:rotate-90" />
              </CollapsibleTrigger>
            </SidebarMenuItem>
            <CollapsibleContent>
              <SidebarMenu className="gap-0.5">
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={pathname === "/sales-organizations/regions"}
                    render={<Link to="/sales-organizations/regions" />}
                    tooltip="Region"
                    className="h-7 pl-5 text-xs"
                  >
                    <MapPinIcon />
                    <span>Region</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={pathname === "/sales-organizations/entities"}
                    render={<Link to="/sales-organizations/entities" />}
                    tooltip="Entity"
                    className="h-7 pl-5 text-xs"
                  >
                    <Building2Icon />
                    <span>Entity</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={pathname === "/sales-organizations/branches"}
                    render={<Link to="/sales-organizations/branches" />}
                    tooltip="Branch"
                    className="h-7 pl-5 text-xs"
                  >
                    <StoreIcon />
                    <span>Branch</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </CollapsibleContent>
          </Collapsible>
          <Collapsible defaultOpen={pathname.startsWith("/sales-order")} className="group/sales-order">
            <SidebarMenuItem>
              <CollapsibleTrigger className="flex h-8 w-full items-center gap-2 rounded-md px-3 text-xs font-medium text-muted-foreground group-data-[collapsible=icon]:hidden">
                Sales Order
                <ChevronRightIcon className="ml-auto transition-transform group-data-open/sales-order:rotate-90" />
              </CollapsibleTrigger>
            </SidebarMenuItem>
            <CollapsibleContent>
              <div className="px-5 pt-1 pb-0.5 text-[10px] font-medium text-muted-foreground group-data-[collapsible=icon]:hidden">
                Customer
              </div>
              <SidebarMenu className="gap-0.5">
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={pathname === "/sales-order/customer/customer-titles"}
                    render={<Link to="/sales-order/customer/customer-titles" />}
                    tooltip="Customer Title"
                    className="h-7 pl-8 text-xs"
                  >
                    <UserRoundIcon />
                    <span>Customer Title</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                {[
                  ["customer-types", "Customer Type", MapPinIcon],
                  ["customer-type-level2", "Customer Type Level 2", Layers3Icon],
                  ["customer-type-level3", "Customer Type Level 3", Layers3Icon],
                  ["customer-type-level4", "Customer Type Level 4", Layers3Icon],
                  ["customer-type-level5", "Customer Type Level 5", Layers3Icon],
                  ["customer-groups", "Customer Group", UsersRoundIcon],
                  ["customer-classifications", "Customer Classification", Building2Icon],
                  ["customer-categories", "Customer Category", StoreIcon],
                  ["customer-counter-types", "Customer Counter Type", BadgeDollarSignIcon],
                  ["customer-districts", "Customer District", MapPinIcon],
                  ["customer-beats", "Customer Beat", Layers3Icon],
                  ["customer-sub-beats", "Customer Sub-Beat", MapPinIcon],
                ].map(([path, label, Icon]) => (
                  <SidebarMenuItem key={path as string}>
                    <SidebarMenuButton
                      isActive={pathname === `/sales-order/customer/${path}`}
                      render={<Link to={`/sales-order/customer/${path}`} />}
                      tooltip={label as string}
                      className="h-7 pl-8 text-xs"
                    >
                      {Icon ? <Icon /> : null}
                      <span>{label as string}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </CollapsibleContent>
          </Collapsible>
          <Collapsible defaultOpen={pathname.startsWith("/product-master")} className="group/product-master">
            <SidebarMenuItem>
              <CollapsibleTrigger className="flex h-8 w-full items-center gap-2 rounded-md px-3 text-xs font-medium text-muted-foreground group-data-[collapsible=icon]:hidden">
                Product Master
                <ChevronRightIcon className="ml-auto transition-transform group-data-open/product-master:rotate-90" />
              </CollapsibleTrigger>
            </SidebarMenuItem>
            <CollapsibleContent>
              <SidebarMenu className="gap-0.5">
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={pathname === "/product-master/price-types"}
                    render={<Link to="/product-master/price-types" />}
                    tooltip="Price Type"
                    className="h-7 pl-5 text-xs"
                  >
                    <BadgeDollarSignIcon />
                    <span>Price Type</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </CollapsibleContent>
          </Collapsible>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} onLogout={onLogout} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
