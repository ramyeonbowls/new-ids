import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import { confirmDelete } from "@/lib/confirm-delete"
import { createColumnHelper, type PaginationState, type SortingState } from "@tanstack/react-table"
import { DownloadIcon, EllipsisIcon, FileDownIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react"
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
import { ImportExcelDialog } from "@/components/import-excel-dialog"
import { downloadExcel, downloadExcelTemplate, readExcelFile, type ExcelColumn } from "@/lib/excel"
import {
  createMasterData,
  deleteMasterData,
  exportMasterData,
  importMasterData,
  listMasterData,
  updateMasterData,
} from "@/lib/master-data"

type Row = {
  id: string
  ctg_cust_type: string
  ctg_cust_desc: string | null
  ctg_cust_short: string | null
  ctg_def_price_code: string | null
  ctg_def_disc_code: string | null
}
const excelColumns: ExcelColumn[] = [
  { key: "ctg_cust_type", header: "ctg_cust_type" },
  { key: "ctg_cust_desc", header: "ctg_cust_desc" },
  { key: "ctg_cust_short", header: "ctg_cust_short" },
  { key: "ctg_def_price_code", header: "ctg_def_price_code" },
  { key: "ctg_def_disc_code", header: "ctg_def_disc_code" },
]

export function CustomerCategoryPage() {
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
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [priceOptions, setPriceOptions] = useState<{ value: string; label: string }[]>([])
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
      const result = await listMasterData<Row>("customer-categories", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load categories",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, sorting, search])
  const loadOptions = useCallback(async () => {
    try {
      const result = await listMasterData<{ ipc_code: string; ipc_desc: string | null }>(
        "price-types",
        new URLSearchParams({ page: "1", per_page: "100" }),
      )
      setPriceOptions(
        result.data.map((item) => ({
          value: item.ipc_code,
          label: item.ipc_desc ? `${item.ipc_code} - ${item.ipc_desc}` : item.ipc_code,
        })),
      )
    } catch (cause) {
      toast.add({
        title: "Could not load price types",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }, [])
  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 0)
    return () => window.clearTimeout(timeout)
  }, [load])
  useEffect(() => {
    const timeout = window.setTimeout(() => void loadOptions(), 0)
    return () => window.clearTimeout(timeout)
  }, [loadOptions])
  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : {})
    setDrawerOpen(true)
  }, [])
  const removeRecord = useCallback(
    async (record: Row) => {
      if (!(await confirmDelete("Delete this customer category?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("customer-categories", record.id)
        toast.add({ title: "Customer category deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete category",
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
      columnHelper.accessor("ctg_cust_type", {
        header: "Category",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("ctg_cust_desc", { header: "Description" }),
      columnHelper.accessor("ctg_cust_short", { header: "Short" }),
      columnHelper.accessor("ctg_def_price_code", { header: "Price Code" }),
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
      if (editing) await updateMasterData("customer-categories", editing.id, values)
      else await createMasterData("customer-categories", values)
      toast.add({ title: editing ? "Category updated" : "Category created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save category",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }
  async function importFile(file: File) {
    try {
      const rows = await readExcelFile(file)
      const result = await importMasterData("customer-categories", { rows })
      toast.add({ title: "Import completed", description: `${result.imported} record(s) imported.`, type: "success" })
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not import categories",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }
  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("customer-categories")
      await downloadExcel(result.data, excelColumns, "customer-categories.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export categories",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }
  function setField(name: string, value: unknown) {
    setValues((current) => ({ ...current, [name]: value }))
  }
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SALES ORDER / CUSTOMER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Customer Category</h1>
          <p className="text-sm text-muted-foreground">Manage customer category master data.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.xml,.csv"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) void importFile(file)
            }}
          />
          <Button
            variant="outline"
            onClick={() => void downloadExcelTemplate(excelColumns, "customer-categories.xlsx")}
          >
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="customer-categories" title="Customer Categories" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add category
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
            placeholder="Search customer categories..."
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
            <DrawerTitle>{editing ? "Edit Customer Category" : "Create Customer Category"}</DrawerTitle>
            <DrawerDescription>Enter customer category fields.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="ctg_cust_type">Category *</FieldLabel>
                  <Input
                    id="ctg_cust_type"
                    value={String(values.ctg_cust_type ?? "")}
                    onChange={(event) => setField("ctg_cust_type", event.target.value)}
                    maxLength={10}
                    required
                  />
                  <FieldDescription>Unique customer category code.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="ctg_cust_desc">Description</FieldLabel>
                  <Input
                    id="ctg_cust_desc"
                    value={String(values.ctg_cust_desc ?? "")}
                    onChange={(event) => setField("ctg_cust_desc", event.target.value)}
                    maxLength={100}
                  />
                  <FieldDescription>Category description.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="ctg_cust_short">Short name</FieldLabel>
                  <Input
                    id="ctg_cust_short"
                    value={String(values.ctg_cust_short ?? "")}
                    onChange={(event) => setField("ctg_cust_short", event.target.value)}
                    maxLength={30}
                  />
                  <FieldDescription>Short display name.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel>Default price code</FieldLabel>
                  <Select
                    value={String(values.ctg_def_price_code ?? "")}
                    onValueChange={(value) => setField("ctg_def_price_code", value)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select price type" />
                    </SelectTrigger>
                    <SelectContent>
                      {priceOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>Default price code relation.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="ctg_def_disc_code">Default discount code</FieldLabel>
                  <Input
                    id="ctg_def_disc_code"
                    value={String(values.ctg_def_disc_code ?? "")}
                    onChange={(event) => setField("ctg_def_disc_code", event.target.value)}
                    maxLength={10}
                  />
                  <FieldDescription>Default discount code.</FieldDescription>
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
