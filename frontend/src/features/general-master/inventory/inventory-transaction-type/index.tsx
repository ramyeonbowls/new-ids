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
  tt_txn_type_code: string
  tt_txn_type_description: string | null
  tt_allow_inventory_txn_entry: string | null
  tt_allow_negative_qty_entry: string | null
  tt_interface_to_gl: string | null
}
const excelColumns: ExcelColumn[] = [
  { key: "tt_txn_type_code", header: "tt_txn_type_code" },
  { key: "tt_txn_type_description", header: "tt_txn_type_description" },
  { key: "tt_allow_inventory_txn_entry", header: "tt_allow_inventory_txn_entry" },
  { key: "tt_allow_negative_qty_entry", header: "tt_allow_negative_qty_entry" },
  { key: "tt_negative_qty_value", header: "tt_negative_qty_value" },
  { key: "tt_update_qty_on_hand", header: "tt_update_qty_on_hand" },
  { key: "tt_update_stock_movement", header: "tt_update_stock_movement" },
  { key: "tt_interface_to_gl", header: "tt_interface_to_gl" },
  { key: "tt_gl_txn_type", header: "tt_gl_txn_type" },
  { key: "tt_movement_weekly_txn_type", header: "tt_movement_weekly_txn_type" },
  { key: "tt_mov_weekly_txn_type_dec", header: "tt_mov_weekly_txn_type_dec" },
]
const flagFields = [
  ["tt_allow_inventory_txn_entry", "Allow Inventory Entry"],
  ["tt_allow_negative_qty_entry", "Allow Negative Entry"],
  ["tt_negative_qty_value", "Negative Qty Value"],
  ["tt_update_qty_on_hand", "Update Qty On Hand"],
  ["tt_update_stock_movement", "Update Stock Movement"],
  ["tt_interface_to_gl", "Interface To GL"],
] as const

export function InventoryTransactionTypePage() {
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
      const r = await listMasterData<Row>("inventory-transaction-types", p)
      setRows(r.data)
      setTotal(r.total)
      setPageCount(r.last_page)
    } catch (c) {
      toast.add({
        title: "Could not load inventory transaction types",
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
  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : {})
    setDrawerOpen(true)
  }, [])
  const removeRecord = useCallback(
    async (record: Row) => {
      if (!(await confirmDelete("Delete this transaction type?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("inventory-transaction-types", record.id)
        toast.add({ title: "Transaction type deleted", type: "success" })
        await load()
      } catch (c) {
        toast.add({
          title: "Could not delete transaction type",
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
      columnHelper.accessor("tt_txn_type_code", {
        header: "Type Code",
        cell: (i) => <span className="font-medium">{i.getValue()}</span>,
      }),
      columnHelper.accessor("tt_txn_type_description", { header: "Description" }),
      columnHelper.accessor("tt_interface_to_gl", { header: "Interface GL" }),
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
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      if (editing) await updateMasterData("inventory-transaction-types", editing.id, values)
      else await createMasterData("inventory-transaction-types", values)
      toast.add({ title: editing ? "Transaction type updated" : "Transaction type created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (c) {
      toast.add({
        title: "Could not save transaction type",
        description: c instanceof Error ? c.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }
  async function exportRows() {
    const r = await exportMasterData<Record<string, unknown>>("inventory-transaction-types")
    await downloadExcel(r.data, excelColumns, "inventory-transaction-types.xlsx")
  }
  function setField(name: string, value: unknown) {
    setValues((c) => ({ ...c, [name]: value }))
  }
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / INVENTORY MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Inventory Transaction Type</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => void downloadExcelTemplate(excelColumns, "inventory-transaction-types.xlsx")}
          >
            <FileDownIcon />
            Template
          </Button>
          <ImportExcelDialog
            endpoint="inventory-transaction-types"
            title="Inventory Transaction Types"
            onImported={load}
          />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon />
            Add type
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
            placeholder="Search transaction types..."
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
            <DrawerTitle>{editing ? "Edit Transaction Type" : "Create Transaction Type"}</DrawerTitle>
            <DrawerDescription>Enter inventory transaction settings.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="tt_txn_type_code">Type Code *</FieldLabel>
                  <Input
                    id="tt_txn_type_code"
                    value={String(values.tt_txn_type_code ?? "")}
                    onChange={(e) => setField("tt_txn_type_code", e.target.value)}
                    maxLength={5}
                    required
                  />
                  <FieldDescription>Maximum 5 characters.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="tt_txn_type_description">Description</FieldLabel>
                  <Input
                    id="tt_txn_type_description"
                    value={String(values.tt_txn_type_description ?? "")}
                    onChange={(e) => setField("tt_txn_type_description", e.target.value)}
                    maxLength={100}
                  />
                  <FieldDescription>Maximum 100 characters.</FieldDescription>
                </Field>
                {flagFields.map(([name, label]) => (
                  <Field key={name}>
                    <FieldLabel>{label}</FieldLabel>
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
                <Field>
                  <FieldLabel htmlFor="tt_gl_txn_type">GL Transaction Type</FieldLabel>
                  <Input
                    id="tt_gl_txn_type"
                    value={String(values.tt_gl_txn_type ?? "")}
                    onChange={(e) => setField("tt_gl_txn_type", e.target.value)}
                    maxLength={5}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="tt_movement_weekly_txn_type">Weekly Transaction Type</FieldLabel>
                  <Input
                    id="tt_movement_weekly_txn_type"
                    value={String(values.tt_movement_weekly_txn_type ?? "")}
                    onChange={(e) => setField("tt_movement_weekly_txn_type", e.target.value)}
                    maxLength={5}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="tt_mov_weekly_txn_type_dec">Weekly Description</FieldLabel>
                  <Input
                    id="tt_mov_weekly_txn_type_dec"
                    value={String(values.tt_mov_weekly_txn_type_dec ?? "")}
                    onChange={(e) => setField("tt_mov_weekly_txn_type_dec", e.target.value)}
                    maxLength={30}
                  />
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
