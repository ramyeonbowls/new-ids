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
import { toast } from "@/components/ui/toast"
import { downloadExcel, downloadExcelTemplate, type ExcelColumn } from "@/lib/excel"
import {
  createMasterData,
  deleteMasterData,
  exportMasterData,
  listMasterData,
  updateMasterData,
} from "@/lib/master-data"

type Row = { id: string; wt_type_id: string; wt_type_desc: string | null }
const excelColumns: ExcelColumn[] = [
  { key: "wt_type_id", header: "wt_type_id" },
  { key: "wt_type_desc", header: "wt_type_desc" },
]
export function WarehouseTypePage() {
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
      const r = await listMasterData<Row>("warehouse-types", p)
      setRows(r.data)
      setTotal(r.total)
      setPageCount(r.last_page)
    } catch (c) {
      toast.add({
        title: "Could not load warehouse types",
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
      if (!(await confirmDelete("Delete this warehouse type?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("warehouse-types", record.id)
        toast.add({ title: "Warehouse type deleted", type: "success" })
        await load()
      } catch (c) {
        toast.add({
          title: "Could not delete warehouse type",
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
      columnHelper.accessor("wt_type_id", {
        header: "Type ID",
        cell: (i) => <span className="font-medium">{i.getValue()}</span>,
      }),
      columnHelper.accessor("wt_type_desc", { header: "Description" }),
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
      if (editing) await updateMasterData("warehouse-types", editing.id, values)
      else await createMasterData("warehouse-types", values)
      toast.add({ title: editing ? "Warehouse type updated" : "Warehouse type created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (c) {
      toast.add({
        title: "Could not save warehouse type",
        description: c instanceof Error ? c.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }
  async function exportRows() {
    const r = await exportMasterData<Record<string, unknown>>("warehouse-types")
    await downloadExcel(r.data, excelColumns, "warehouse-types.xlsx")
  }
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / INVENTORY MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Warehouse Type</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "warehouse-types.xlsx")}>
            <FileDownIcon />
            Template
          </Button>
          <ImportExcelDialog endpoint="warehouse-types" title="Warehouse Types" onImported={load} />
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
            placeholder="Search warehouse types..."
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
            <DrawerTitle>{editing ? "Edit Warehouse Type" : "Create Warehouse Type"}</DrawerTitle>
            <DrawerDescription>Enter warehouse type fields.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="wt_type_id">Type ID *</FieldLabel>
                  <Input
                    id="wt_type_id"
                    value={String(values.wt_type_id ?? "")}
                    onChange={(e) => setValues((c) => ({ ...c, wt_type_id: e.target.value }))}
                    maxLength={9}
                    required
                  />
                  <FieldDescription>Maximum 9 characters.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="wt_type_desc">Description</FieldLabel>
                  <Input
                    id="wt_type_desc"
                    value={String(values.wt_type_desc ?? "")}
                    onChange={(e) => setValues((c) => ({ ...c, wt_type_desc: e.target.value }))}
                    maxLength={30}
                  />
                  <FieldDescription>Maximum 30 characters.</FieldDescription>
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
