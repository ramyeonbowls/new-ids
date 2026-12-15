import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { confirmDelete } from "@/lib/confirm-delete"
import { createColumnHelper, type PaginationState, type SortingState } from "@tanstack/react-table"
import { DownloadIcon, EllipsisIcon, FileDownIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react"

import { ImportExcelDialog } from "@/components/import-excel-dialog"
import { ServerDataTable } from "@/components/server-data-table"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/components/ui/toast"
import { downloadExcel, downloadExcelTemplate, type ExcelColumn } from "@/lib/excel"
import {
  createMasterData,
  deleteMasterData,
  exportMasterData,
  listMasterData,
  updateMasterData,
} from "@/lib/master-data"

type Row = {
  id: string
  zm_region: string
  zm_entity: string
  zm_branch: string
  zm_zone_id: string
  zm_zone_desc: string | null
}
type Region = { rg_region_code: string; rg_region_desc: string | null }
type Entity = { ge_region_id: string; ge_entity_id: string; ge_entity_desc: string | null }
type Branch = { br_region: string; br_entity: string; br_branch_id: string; br_branch_desc: string | null }

const excelColumns: ExcelColumn[] = [
  { key: "zm_region", header: "zm_region" },
  { key: "zm_entity", header: "zm_entity" },
  { key: "zm_branch", header: "zm_branch" },
  { key: "zm_zone_id", header: "zm_zone_id" },
  { key: "zm_zone_desc", header: "zm_zone_desc" },
]

export function ShippingZonePage() {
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
  const [values, setValues] = useState<Record<string, unknown>>({})
  const [saving, setSaving] = useState(false)
  const [regions, setRegions] = useState<Region[]>([])
  const [entities, setEntities] = useState<Entity[]>([])
  const [branches, setBranches] = useState<Branch[]>([])

  const load = useCallback(async () => {
    setLoading(true)
    try {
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
      const result = await listMasterData<Row>("shipping-zones", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load shipping zones",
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
    const timeout = window.setTimeout(() => {
      void Promise.all([
        listMasterData<Region>("regions", new URLSearchParams({ per_page: "100" })),
        listMasterData<Entity>("entities", new URLSearchParams({ per_page: "100" })),
        listMasterData<Branch>("branches", new URLSearchParams({ per_page: "100" })),
      ])
        .then(([regionResult, entityResult, branchResult]) => {
          setRegions(regionResult.data)
          setEntities(entityResult.data)
          setBranches(branchResult.data)
        })
        .catch(() => {
          toast.add({ title: "Could not load shipping zone references", type: "error" })
        })
    }, 0)
    return () => window.clearTimeout(timeout)
  }, [])

  const filteredEntities = useMemo(
    () => entities.filter((entity) => !values.zm_region || entity.ge_region_id === values.zm_region),
    [entities, values.zm_region],
  )
  const filteredBranches = useMemo(
    () =>
      branches.filter(
        (branch) =>
          (!values.zm_region || branch.br_region === values.zm_region) &&
          (!values.zm_entity || branch.br_entity === values.zm_entity),
      ),
    [branches, values.zm_region, values.zm_entity],
  )

  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : {})
    setDrawerOpen(true)
  }, [])

  const removeRecord = useCallback(
    async (record: Row) => {
      if (!(await confirmDelete("Delete this shipping zone?", "This action cannot be undone."))) return
      await deleteMasterData("shipping-zones", record.id)
      toast.add({ title: "Shipping zone deleted", type: "success" })
      await load()
    },
    [load],
  )

  const columnHelper = useMemo(() => createColumnHelper<Row>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor("zm_region", {
        header: "Region",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("zm_entity", { header: "Entity" }),
      columnHelper.accessor("zm_branch", { header: "Branch" }),
      columnHelper.accessor("zm_zone_id", { header: "Zone ID" }),
      columnHelper.accessor("zm_zone_desc", { header: "Description" }),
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

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      if (editing) await updateMasterData("shipping-zones", editing.id, values)
      else await createMasterData("shipping-zones", values)
      toast.add({ title: editing ? "Shipping zone updated" : "Shipping zone created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save shipping zone",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    const result = await exportMasterData<Record<string, unknown>>("shipping-zones")
    await downloadExcel(result.data, excelColumns, "shipping-zones.xlsx")
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SALES ORDER / SALESMAN</p>
          <h1 className="text-2xl font-semibold tracking-tight">Shipping Zone</h1>
          <p className="text-sm text-muted-foreground">Manage regional shipping zones.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "shipping-zones.xlsx")}>
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="shipping-zones" title="Shipping Zones" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add zone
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
            placeholder="Search zones..."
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
          <DrawerHeader className="border-b px-4 py-2">
            <DrawerTitle>{editing ? "Edit Shipping Zone" : "Create Shipping Zone"}</DrawerTitle>
            <DrawerDescription>Enter region, entity, branch, and zone fields.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel>Region *</FieldLabel>
                  <Select
                    value={String(values.zm_region ?? "")}
                    onValueChange={(value) =>
                      setValues((current) => ({ ...current, zm_region: value, zm_entity: "", zm_branch: "" }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select region" />
                    </SelectTrigger>
                    <SelectContent>
                      {regions.map((region) => (
                        <SelectItem key={region.rg_region_code} value={region.rg_region_code}>
                          {region.rg_region_code} - {region.rg_region_desc ?? "Region"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>Choose the sales region.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel>Entity *</FieldLabel>
                  <Select
                    value={String(values.zm_entity ?? "")}
                    onValueChange={(value) => setValues((current) => ({ ...current, zm_entity: value, zm_branch: "" }))}
                    disabled={!values.zm_region}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select entity" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredEntities.map((entity) => (
                        <SelectItem key={entity.ge_entity_id} value={entity.ge_entity_id}>
                          {entity.ge_entity_id} - {entity.ge_entity_desc ?? "Entity"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>Choose an entity in the selected region.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel>Branch *</FieldLabel>
                  <Select
                    value={String(values.zm_branch ?? "")}
                    onValueChange={(value) => setValues((current) => ({ ...current, zm_branch: value }))}
                    disabled={!values.zm_entity}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select branch" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredBranches.map((branch) => (
                        <SelectItem key={branch.br_branch_id} value={branch.br_branch_id}>
                          {branch.br_branch_id} - {branch.br_branch_desc ?? "Branch"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>Choose a branch in the selected entity.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="zm_zone_id">Zone ID *</FieldLabel>
                  <Input
                    id="zm_zone_id"
                    value={String(values.zm_zone_id ?? "")}
                    onChange={(event) => setValues((current) => ({ ...current, zm_zone_id: event.target.value }))}
                    maxLength={20}
                    required
                  />
                  <FieldDescription>Unique zone ID. Maximum 20 characters.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="zm_zone_desc">Description</FieldLabel>
                  <Input
                    id="zm_zone_desc"
                    value={String(values.zm_zone_desc ?? "")}
                    onChange={(event) => setValues((current) => ({ ...current, zm_zone_desc: event.target.value }))}
                    maxLength={100}
                  />
                  <FieldDescription>Shipping zone description. Maximum 100 characters.</FieldDescription>
                </Field>
              </FieldGroup>
            </div>
            <DrawerFooter className="flex-row border-t px-4 py-2">
              <Button type="button" variant="outline" onClick={() => setDrawerOpen(false)} className="flex-auto">
                Cancel
              </Button>
              <Button type="submit" disabled={saving} className="flex-auto">
                {saving ? "Saving..." : "Save"}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
