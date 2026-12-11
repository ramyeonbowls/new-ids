import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { createColumnHelper, type PaginationState, type SortingState } from "@tanstack/react-table"
import {
  ChevronDownIcon,
  ChevronRightIcon,
  DownloadIcon,
  EllipsisIcon,
  FileDownIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  Trash2Icon,
} from "lucide-react"

import { ImportExcelDialog } from "@/components/import-excel-dialog"
import { ServerDataTable } from "@/components/server-data-table"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { downloadExcel, downloadExcelTemplate, type ExcelColumn } from "@/lib/excel"

type Row = {
  id: string
  groupid: string
  groupname: string
  menuids: number[]
}

type WebMenu = {
  menuid: number
  previd: number | null
  level: number | null
  menu: string | null
  mlink: string | null
  menuseq: number | null
  tcode: string
}

type MenuTreeRow = {
  menu: WebMenu
  depth: number
  hasChildren: boolean
}

function getDescendantIds(menuId: number, menus: WebMenu[]): number[] {
  const childrenByParent = new Map<number, WebMenu[]>()
  for (const menu of menus) {
    if (menu.previd) {
      const siblings = childrenByParent.get(menu.previd) ?? []
      siblings.push(menu)
      childrenByParent.set(menu.previd, siblings)
    }
  }

  const descendants: number[] = []
  const visited = new Set<number>()
  const pending = [menuId]

  while (pending.length > 0) {
    const parentId = pending.shift()
    if (parentId === undefined || visited.has(parentId)) continue
    visited.add(parentId)

    for (const child of childrenByParent.get(parentId) ?? []) {
      descendants.push(child.menuid)
      pending.push(child.menuid)
    }
  }

  return descendants
}

const excelColumns: ExcelColumn[] = [
  { key: "groupid", header: "groupid" },
  { key: "groupname", header: "groupname" },
  { key: "menuids", header: "menuids" },
]

export function UserMasterGroupPage() {
  const [rows, setRows] = useState<Row[]>([])
  const [total, setTotal] = useState(0)
  const [pageCount, setPageCount] = useState(1)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [searchDraft, setSearchDraft] = useState("")
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })
  const [sorting, setSorting] = useState<SortingState>([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<Row | null>(null)
  const [groupId, setGroupId] = useState("")
  const [groupName, setGroupName] = useState("")
  const [selectedMenuIds, setSelectedMenuIds] = useState<number[]>([])
  const [menuSearch, setMenuSearch] = useState("")
  const [menus, setMenus] = useState<WebMenu[]>([])
  const [loadingMenus, setLoadingMenus] = useState(true)
  const [saving, setSaving] = useState(false)
  const [expandedMenuIds, setExpandedMenuIds] = useState<Set<number>>(new Set())

  const loadMenus = useCallback(async () => {
    setLoadingMenus(true)
    try {
      const token = sessionStorage.getItem("ids.auth.token")
      const response = await fetch("/api/user-master-groups/menus", {
        headers: {
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      })
      const data = await response.json().catch(() => null)
      if (!response.ok) throw new Error(data?.message ?? "Could not load menus.")
      const nextMenus = Array.isArray(data?.data) ? data.data : []
      setMenus(nextMenus)
      setExpandedMenuIds((current) => {
        if (current.size > 0) return current
        return new Set(
          nextMenus
            .filter((menu: WebMenu) => menu.previd === null || menu.previd === 0)
            .map((menu: WebMenu) => menu.menuid),
        )
      })
    } catch (cause) {
      toast.add({
        title: "Could not load menu master",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setLoadingMenus(false)
    }
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const token = sessionStorage.getItem("ids.auth.token")
      const params = new URLSearchParams({
        page: String(pagination.pageIndex + 1),
        per_page: String(pagination.pageSize),
        search,
      })
      const sort = sorting[0]
      if (sort) {
        params.set("sort", sort.id)
        params.set("direction", sort.desc ? "desc" : "asc")
      }
      const response = await fetch(`/api/user-master-groups?${params.toString()}`, {
        headers: {
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      })
      const data = await response.json().catch(() => null)
      if (!response.ok) throw new Error(data?.message ?? "Could not load user groups.")
      setRows(Array.isArray(data?.data) ? data.data : [])
      setTotal(Number(data?.total ?? 0))
      setPageCount(Number(data?.last_page ?? 1))
    } catch (cause) {
      toast.add({
        title: "Could not load user groups",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, search, sorting])

  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 0)
    return () => window.clearTimeout(timeout)
  }, [load])

  useEffect(() => {
    const timeout = window.setTimeout(() => void loadMenus(), 0)
    return () => window.clearTimeout(timeout)
  }, [loadMenus])

  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setGroupId(record?.groupid ?? "")
    setGroupName(record?.groupname ?? "")
    setSelectedMenuIds(record?.menuids ?? [])
    setMenuSearch("")
    setDrawerOpen(true)
  }, [])

  const removeRecord = useCallback(
    async (record: Row) => {
      if (!window.confirm(`Delete user group ${record.groupid}? This also removes its menu ACL.`)) return
      try {
        const token = sessionStorage.getItem("ids.auth.token")
        const response = await fetch(`/api/user-master-groups/${record.id}`, {
          method: "DELETE",
          headers: {
            Accept: "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        })
        const data = await response.json().catch(() => null)
        if (!response.ok) throw new Error(data?.message ?? "Could not delete user group.")
        toast.add({ title: "User master group deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete user master group",
          description: cause instanceof Error ? cause.message : "Please try again.",
          type: "error",
        })
      }
    },
    [load],
  )

  const columnHelper = useMemo(() => createColumnHelper<Row>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor("groupid", {
        header: "Group ID",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("groupname", { header: "Group name" }),
      columnHelper.accessor("menuids", {
        header: "Menu access",
        cell: (info) => <span>{info.getValue().length} menu(s)</span>,
      }),
      columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Row actions" />}>
              <EllipsisIcon data-icon="inline" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => openDrawer(row.original)}>
                <PencilIcon data-icon="inline-start" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem className="text-destructive" onClick={() => void removeRecord(row.original)}>
                <Trash2Icon data-icon="inline-start" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      }),
    ],
    [columnHelper, openDrawer, removeRecord],
  )

  const menuTreeRows = useMemo<MenuTreeRow[]>(() => {
    const byId = new Map(menus.map((menu) => [menu.menuid, menu]))
    const childrenByParent = new Map<number, WebMenu[]>()

    for (const menu of menus) {
      if (!menu.previd) continue
      const siblings = childrenByParent.get(menu.previd) ?? []
      siblings.push(menu)
      childrenByParent.set(menu.previd, siblings)
    }

    const sortMenus = (a: WebMenu, b: WebMenu) =>
      (a.level ?? 999) - (b.level ?? 999) ||
      (a.menuseq ?? 999999) - (b.menuseq ?? 999999) ||
      (a.menu ?? "").localeCompare(b.menu ?? "")

    for (const siblings of childrenByParent.values()) {
      siblings.sort(sortMenus)
    }

    const roots = menus.filter((menu) => !menu.previd || !byId.has(menu.previd)).sort(sortMenus)

    const query = menuSearch.trim().toLowerCase()
    const visibleIds = new Set<number>()

    if (query) {
      const addDescendants = (menuId: number) => {
        visibleIds.add(menuId)
        for (const child of childrenByParent.get(menuId) ?? []) {
          addDescendants(child.menuid)
        }
      }

      for (const menu of menus) {
        const matches = [menu.menu, menu.mlink, menu.tcode].some((value) => (value ?? "").toLowerCase().includes(query))
        if (!matches) continue

        addDescendants(menu.menuid)
        let current = menu
        while (current.previd) {
          visibleIds.add(current.previd)
          const parent = byId.get(current.previd)
          if (!parent) break
          current = parent
        }
      }
    }

    const rows: MenuTreeRow[] = []
    const visit = (nodes: WebMenu[], depth: number) => {
      for (const menu of nodes) {
        if (query && !visibleIds.has(menu.menuid)) continue

        const children = childrenByParent.get(menu.menuid) ?? []
        rows.push({
          menu,
          depth,
          hasChildren: children.length > 0,
        })

        if (!query && !expandedMenuIds.has(menu.menuid) && children.length > 0) continue
        visit(children, depth + 1)
      }
    }

    visit(roots, 0)
    return rows
  }, [expandedMenuIds, menuSearch, menus])

  function toggleMenu(menuId: number) {
    const menuIds = [menuId, ...getDescendantIds(menuId, menus)]
    setSelectedMenuIds((current) => {
      const selectedCount = menuIds.filter((id) => current.includes(id)).length
      if (selectedCount === menuIds.length) {
        return current.filter((id) => !menuIds.includes(id))
      }
      return [...new Set([...current, ...menuIds])]
    })
  }

  function toggleMenuExpanded(menuId: number) {
    setExpandedMenuIds((current) => {
      const next = new Set(current)
      if (next.has(menuId)) {
        next.delete(menuId)
      } else {
        next.add(menuId)
      }
      return next
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedMenuIds.length) {
      toast.add({
        title: "Select at least one menu",
        description: "Choose menus to assign to this group.",
        type: "warning",
      })
      return
    }

    setSaving(true)
    try {
      const token = sessionStorage.getItem("ids.auth.token")
      const url = editing ? `/api/user-master-groups/${editing.id}` : "/api/user-master-groups"
      const response = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          groupid: groupId,
          groupname: groupName,
          menuids: selectedMenuIds,
        }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok) throw new Error(data?.message ?? "Could not save user master group.")
      toast.add({
        title: editing ? "User master group updated" : "User master group created",
        description: `${selectedMenuIds.length} menu(s) assigned to ${groupId}.`,
        type: "success",
      })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save user master group",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const token = sessionStorage.getItem("ids.auth.token")
      const response = await fetch("/api/user-master-groups/export", {
        headers: {
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      })
      const data = await response.json().catch(() => null)
      if (!response.ok) throw new Error(data?.message ?? "Could not export user groups.")
      await downloadExcel(data?.data ?? [], excelColumns, "user-master-groups.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export user groups",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">User Master Group</h1>
          <p className="text-sm text-muted-foreground">Manage user groups and their menu access.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "user-master-groups.xlsx")}>
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="user-master-groups" title="User Master Groups" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add group
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground size-4" />
          <Input
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                setPagination((current) => ({ ...current, pageIndex: 0 }))
                setSearch(searchDraft)
              }
            }}
            placeholder="Search user groups..."
            className="pl-9"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setPagination((current) => ({ ...current, pageIndex: 0 }))
            setSearch(searchDraft)
          }}
        >
          Search
        </Button>
      </div>

      <ServerDataTable
        data={rows}
        columns={columns}
        loading={loading}
        pagination={pagination}
        pageCount={pageCount}
        sorting={sorting}
        total={total}
        onPaginationChange={setPagination}
        onSortingChange={setSorting}
      />

      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} swipeDirection="right">
        <DrawerContent className="!w-full !max-w-full sm:!w-[50vw] sm:!max-w-[50vw] flex h-full flex-col">
          <DrawerHeader className="border-b">
            <DrawerTitle>{editing ? "Edit User Master Group" : "Create User Master Group"}</DrawerTitle>
            <DrawerDescription>Enter group details and assign menu access.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
            <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)]">
              <div className="border-b p-5 lg:border-r lg:border-b-0">
                <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="groupid">Group ID *</FieldLabel>
                    <Input
                      id="groupid"
                      value={groupId}
                      onChange={(event) => setGroupId(event.target.value)}
                      maxLength={16}
                      required
                      placeholder="ADMIN"
                    />
                    <FieldDescription>Unique group code.</FieldDescription>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="groupname">Group name *</FieldLabel>
                    <Input
                      id="groupname"
                      value={groupName}
                      onChange={(event) => setGroupName(event.target.value)}
                      maxLength={100}
                      required
                      placeholder="Administrator"
                    />
                    <FieldDescription>Display name for this group.</FieldDescription>
                  </Field>
                </FieldGroup>
              </div>
              <div className="flex min-h-0 flex-col gap-3 p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold">Menu access</h2>
                    <p className="text-xs text-muted-foreground">{selectedMenuIds.length} selected</p>
                  </div>
                  <div className="relative w-full max-w-xs">
                    <SearchIcon className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground size-4" />
                    <Input
                      value={menuSearch}
                      onChange={(event) => setMenuSearch(event.target.value)}
                      placeholder="Search menu..."
                      className="pl-9"
                    />
                  </div>
                </div>
                {loadingMenus ? (
                  <p className="py-10 text-center text-sm text-muted-foreground">Loading menus...</p>
                ) : (
                  <FieldSet
                    data-slot="checkbox-group"
                    className="max-h-[520px] gap-0 overflow-y-auto rounded-lg border"
                  >
                    <FieldLegend className="sr-only">Menu access</FieldLegend>
                    {menuTreeRows.map(({ menu, depth, hasChildren }) => {
                      const descendantIds = getDescendantIds(menu.menuid, menus)
                      const hierarchyIds = [menu.menuid, ...descendantIds]
                      const selectedCount = hierarchyIds.filter((menuId) => selectedMenuIds.includes(menuId)).length
                      const selected = selectedCount === hierarchyIds.length
                      const indeterminate = selectedCount > 0 && selectedCount < hierarchyIds.length
                      const isExpanded = menuSearch.trim() !== "" || expandedMenuIds.has(menu.menuid)
                      return (
                        <div key={menu.menuid} className="flex items-center border-b last:border-b-0 hover:bg-muted/30">
                          <div
                            className="flex min-h-11 shrink-0 items-center pr-1"
                            style={{ paddingLeft: `${12 + depth * 18}px` }}
                          >
                            {hasChildren ? (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                aria-label={isExpanded ? "Collapse menu" : "Expand menu"}
                                onClick={() => toggleMenuExpanded(menu.menuid)}
                              >
                                {isExpanded ? (
                                  <ChevronDownIcon data-icon="inline" />
                                ) : (
                                  <ChevronRightIcon data-icon="inline" />
                                )}
                              </Button>
                            ) : (
                              <span className="size-8" />
                            )}
                          </div>
                          <Field orientation="horizontal" className="min-w-0 flex-1 gap-3 py-2.5 pr-3">
                            <Checkbox
                              id={`menu-${menu.menuid}`}
                              checked={selected}
                              indeterminate={indeterminate}
                              onCheckedChange={() => toggleMenu(menu.menuid)}
                            />
                            <FieldLabel
                              htmlFor={`menu-${menu.menuid}`}
                              className="min-w-0 flex-1 cursor-pointer border-0 bg-transparent p-0 hover:bg-transparent"
                            >
                              <span className="block truncate text-sm font-medium">
                                {menu.menu || `Menu ${menu.menuid}`}
                              </span>
                              <span className="block truncate text-xs text-muted-foreground">
                                {menu.mlink || menu.tcode || "-"}
                              </span>
                            </FieldLabel>
                          </Field>
                        </div>
                      )
                    })}
                  </FieldSet>
                )}
              </div>
            </div>
            <DrawerFooter className="border-t p-2">
              <Button type="button" variant="outline" onClick={() => setDrawerOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save group"}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
