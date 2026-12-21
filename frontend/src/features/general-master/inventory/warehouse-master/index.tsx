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
  wh_region: string
  wh_entity: string
  wh_branch_id: string
  wh_loc_id1: string
  wh_loc_id2: string
  wh_loc_name: string | null
  wh_loc_type: string
  [key: string]: unknown
}
type Region = { rg_region_code: string; rg_region_desc: string | null }
type Entity = { ge_region_id: string; ge_entity_id: string; ge_entity_desc: string | null }
type Branch = { br_region: string; br_entity: string; br_branch_id: string; br_branch_desc: string | null }
type WarehouseType = { wt_type_id: string; wt_type_desc: string | null }
const excelColumns: ExcelColumn[] = [
  { key: "wh_region", header: "wh_region" },
  { key: "wh_entity", header: "wh_entity" },
  { key: "wh_branch_id", header: "wh_branch_id" },
  { key: "wh_loc_id1", header: "wh_loc_id1" },
  { key: "wh_loc_id2", header: "wh_loc_id2" },
  { key: "wh_loc_name", header: "wh_loc_name" },
  { key: "wh_loc_type", header: "wh_loc_type" },
]
export function WarehouseMasterPage() {
  const [rows, setRows] = useState<Row[]>([]),
    [total, setTotal] = useState(0),
    [pageCount, setPageCount] = useState(1),
    [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(""),
    [searchDraft, setSearchDraft] = useState(""),
    [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 }),
    [sorting, setSorting] = useState<SortingState>([])
  const [drawerOpen, setDrawerOpen] = useState(false),
    [editing, setEditing] = useState<Row | null>(null),
    [values, setValues] = useState<Record<string, unknown>>({}),
    [saving, setSaving] = useState(false)
  const [regions, setRegions] = useState<Region[]>([]),
    [entities, setEntities] = useState<Entity[]>([]),
    [branches, setBranches] = useState<Branch[]>([]),
    [warehouseTypes, setWarehouseTypes] = useState<WarehouseType[]>([])
  const load = useCallback(async () => {
    setLoading(true)
    try {
      const p = new URLSearchParams({
        page: String(pagination.pageIndex + 1),
        per_page: String(pagination.pageSize),
        search,
      })
      const s = sorting[0]
      if (s) {
        p.set("sort", s.id)
        p.set("direction", s.desc ? "desc" : "asc")
      }
      const r = await listMasterData<Row>("warehouse-masters", p)
      setRows(r.data)
      setTotal(r.total)
      setPageCount(r.last_page)
    } catch (c) {
      toast.add({
        title: "Could not load warehouses",
        description: c instanceof Error ? c.message : "Please try again.",
        type: "error",
      })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, search, sorting])
  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0)
    return () => window.clearTimeout(t)
  }, [load])
  useEffect(() => {
    const t = window.setTimeout(() => {
      void Promise.all([
        listMasterData<Region>("regions", new URLSearchParams({ per_page: "100" })),
        listMasterData<Entity>("entities", new URLSearchParams({ per_page: "100" })),
        listMasterData<Branch>("branches", new URLSearchParams({ per_page: "100" })),
        listMasterData<WarehouseType>("warehouse-types", new URLSearchParams({ per_page: "100" })),
      ])
        .then(([r, e, b, w]) => {
          setRegions(r.data)
          setEntities(e.data)
          setBranches(b.data)
          setWarehouseTypes(w.data)
        })
        .catch(() => toast.add({ title: "Could not load warehouse references", type: "error" }))
    }, 0)
    return () => window.clearTimeout(t)
  }, [])
  const filteredEntities = useMemo(
    () => entities.filter((e) => !values.wh_region || e.ge_region_id === values.wh_region),
    [entities, values.wh_region],
  )
  const filteredBranches = useMemo(
    () =>
      branches.filter(
        (b) =>
          (!values.wh_region || b.br_region === values.wh_region) &&
          (!values.wh_entity || b.br_entity === values.wh_entity),
      ),
    [branches, values.wh_region, values.wh_entity],
  )
  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : { wh_loc_type: "0", wh_loc_flag_disposal: "N", wh_flag_closing: "N" })
    setDrawerOpen(true)
  }, [])
  const removeRecord = useCallback(
    async (record: Row) => {
      if (!(await confirmDelete("Delete this warehouse?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("warehouse-masters", record.id)
        toast.add({ title: "Warehouse deleted", type: "success" })
        await load()
      } catch (c) {
        toast.add({
          title: "Could not delete warehouse",
          description: c instanceof Error ? c.message : "Please try again.",
          type: "error",
        })
      }
    },
    [load],
  )
  const columnHelper = useMemo(() => createColumnHelper<Row>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor("wh_loc_id1", {
        header: "Location ID",
        cell: (i) => <span className="font-medium">{i.getValue()}</span>,
      }),
      columnHelper.accessor("wh_loc_name", { header: "Warehouse" }),
      columnHelper.accessor("wh_region", { header: "Region" }),
      columnHelper.accessor("wh_entity", { header: "Entity" }),
      columnHelper.accessor("wh_branch_id", { header: "Branch" }),
      columnHelper.accessor("wh_loc_type", { header: "Type" }),
      columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Row actions" />}>
              <EllipsisIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => openDrawer(row.original)}>
                <PencilIcon />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem className="text-destructive" onClick={() => void removeRecord(row.original)}>
                <Trash2Icon />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      }),
    ],
    [columnHelper, openDrawer, removeRecord],
  )
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) await updateMasterData("warehouse-masters", editing.id, values)
      else await createMasterData("warehouse-masters", values)
      toast.add({ title: editing ? "Warehouse updated" : "Warehouse created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (c) {
      toast.add({
        title: "Could not save warehouse",
        description: c instanceof Error ? c.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }
  async function exportRows() {
    const r = await exportMasterData<Record<string, unknown>>("warehouse-masters")
    await downloadExcel(r.data, excelColumns, "warehouse-masters.xlsx")
  }
  function setField(name: string, value: unknown) {
    setValues((c) => ({ ...c, [name]: value }))
  }
  const textField = (name: string, label: string, maxLength: number, required = false) => (
    <Field>
      <FieldLabel htmlFor={name}>
        {label}
        {required ? " *" : ""}
      </FieldLabel>
      <Input
        id={name}
        value={String(values[name] ?? "")}
        onChange={(e) => setField(name, e.target.value)}
        maxLength={maxLength}
        required={required}
      />
      <FieldDescription>Maximum {maxLength} characters.</FieldDescription>
    </Field>
  )
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / INVENTORY MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Warehouse Master</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "warehouse-masters.xlsx")}>
            <FileDownIcon />
            Template
          </Button>
          <ImportExcelDialog endpoint="warehouse-masters" title="Warehouse Masters" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon />
            Add warehouse
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground size-4" />
          <Input
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setPagination((c) => ({ ...c, pageIndex: 0 }))
                setSearch(searchDraft)
              }
            }}
            placeholder="Search warehouses..."
            className="pl-9"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setPagination((c) => ({ ...c, pageIndex: 0 }))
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
        <DrawerContent className="!w-full !max-w-full sm:!w-[70vw] sm:!max-w-[70vw] flex h-full flex-col">
          <DrawerHeader className="border-b px-4 py-2">
            <DrawerTitle>{editing ? "Edit Warehouse" : "Create Warehouse"}</DrawerTitle>
            <DrawerDescription>Enter warehouse identity and location details.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel>Region *</FieldLabel>
                  <Select
                    value={String(values.wh_region ?? "")}
                    onValueChange={(v) => setValues((c) => ({ ...c, wh_region: v, wh_entity: "", wh_branch_id: "" }))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select region" />
                    </SelectTrigger>
                    <SelectContent>
                      {regions.map((r) => (
                        <SelectItem key={r.rg_region_code} value={r.rg_region_code}>
                          {r.rg_region_code}
                          {r.rg_region_desc ? ` - ${r.rg_region_desc}` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel>Entity *</FieldLabel>
                  <Select
                    value={String(values.wh_entity ?? "")}
                    onValueChange={(v) => setValues((c) => ({ ...c, wh_entity: v, wh_branch_id: "" }))}
                    disabled={!values.wh_region}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select entity" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredEntities.map((e) => (
                        <SelectItem key={e.ge_entity_id} value={e.ge_entity_id}>
                          {e.ge_entity_id}
                          {e.ge_entity_desc ? ` - ${e.ge_entity_desc}` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel>Branch *</FieldLabel>
                  <Select
                    value={String(values.wh_branch_id ?? "")}
                    onValueChange={(v) => setField("wh_branch_id", v)}
                    disabled={!values.wh_entity}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select branch" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredBranches.map((b) => (
                        <SelectItem key={b.br_branch_id} value={b.br_branch_id}>
                          {b.br_branch_id}
                          {b.br_branch_desc ? ` - ${b.br_branch_desc}` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                {textField("wh_loc_id1", "Location ID 1", 20, true)}
                {textField("wh_loc_id2", "Location ID 2", 20, true)}
                {textField("wh_loc_name", "Warehouse Name", 50)}
                {textField("wh_loc_short", "Short Name", 30)}
                {textField("wh_loc_remark", "Remark", 30)}
                {textField("wh_loc_addr1", "Address 1", 50)}
                {textField("wh_loc_addr2", "Address 2", 50)}
                {textField("wh_loc_addr3", "Address 3", 50)}
                {textField("wh_loc_addr4", "Address 4", 50)}
                {textField("wh_zip_code", "ZIP Code", 5)}
                {textField("wh_city", "City", 15)}
                {textField("wh_loc_phone", "Phone", 15)}
                {textField("wh_loc_fax", "Fax", 15)}
                {textField("wh_loc_email", "Email", 100)}
                <Field>
                  <FieldLabel>Warehouse Type *</FieldLabel>
                  <Select value={String(values.wh_loc_type ?? "0")} onValueChange={(v) => setField("wh_loc_type", v)}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select warehouse type" />
                    </SelectTrigger>
                    <SelectContent>
                      {warehouseTypes.map((w) => (
                        <SelectItem key={w.wt_type_id} value={w.wt_type_id}>
                          {w.wt_type_id}
                          {w.wt_type_desc ? ` - ${w.wt_type_desc}` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                {[
                  "wh_loc_flag_ship",
                  "wh_loc_flag_rec_po",
                  "wh_loc_flag_rec_non_po",
                  "wh_loc_flag_physical",
                  "wh_loc_flag_manual_txn_entry",
                  "wh_loc_flag_transfer",
                  "wh_flag_minus_onhand",
                  "wh_loc_flag_disposal",
                  "wh_flag_closing",
                ].map((name) => (
                  <Field key={name}>
                    <FieldLabel>{name.replace("wh_", "").replaceAll("_", " ")}</FieldLabel>
                    <Select value={String(values[name] ?? "")} onValueChange={(v) => setField(name, v)}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select Y or N" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Y">Yes</SelectItem>
                        <SelectItem value="N">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                ))}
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
