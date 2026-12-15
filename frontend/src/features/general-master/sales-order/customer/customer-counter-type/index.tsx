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
  cct_cust_counter_type: string
  cct_cust_counter_type_desc: string | null
  cct_cust_counter_type_short: string | null
  cct_def_price_code: string | null
  cct_def_disc_code: string | null
}
const excelColumns: ExcelColumn[] = [
  { key: "cct_cust_counter_type", header: "cct_cust_counter_type" },
  { key: "cct_cust_counter_type_desc", header: "cct_cust_counter_type_desc" },
  { key: "cct_cust_counter_type_short", header: "cct_cust_counter_type_short" },
  { key: "cct_def_price_code", header: "cct_def_price_code" },
  { key: "cct_def_disc_code", header: "cct_def_disc_code" },
]

export function CustomerCounterTypePage() {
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
      const result = await listMasterData<Row>("customer-counter-types", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load counter types",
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
      if (!(await confirmDelete("Delete this customer counter type?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("customer-counter-types", record.id)
        toast.add({ title: "Customer counter type deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete counter type",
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
      columnHelper.accessor("cct_cust_counter_type", {
        header: "Counter Type",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("cct_cust_counter_type_desc", { header: "Description" }),
      columnHelper.accessor("cct_cust_counter_type_short", { header: "Short" }),
      columnHelper.accessor("cct_def_price_code", { header: "Price Code" }),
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
      if (editing) await updateMasterData("customer-counter-types", editing.id, values)
      else await createMasterData("customer-counter-types", values)
      toast.add({ title: editing ? "Counter type updated" : "Counter type created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save counter type",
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
      const result = await importMasterData("customer-counter-types", { rows })
      toast.add({ title: "Import completed", description: `${result.imported} record(s) imported.`, type: "success" })
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not import counter types",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }
  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("customer-counter-types")
      await downloadExcel(result.data, excelColumns, "customer-counter-types.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export counter types",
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
          <h1 className="text-2xl font-semibold tracking-tight">Customer Counter Type</h1>
          <p className="text-sm text-muted-foreground">Manage customer counter type master data.</p>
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
            onClick={() => void downloadExcelTemplate(excelColumns, "customer-counter-types.xlsx")}
          >
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="customer-counter-types" title="Customer Counter Types" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add counter type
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
            placeholder="Search counter types..."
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
            <DrawerTitle>{editing ? "Edit Customer Counter Type" : "Create Customer Counter Type"}</DrawerTitle>
            <DrawerDescription>Enter customer counter type fields.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="cct_cust_counter_type">Counter type *</FieldLabel>
                  <Input
                    id="cct_cust_counter_type"
                    value={String(values.cct_cust_counter_type ?? "")}
                    onChange={(event) => setField("cct_cust_counter_type", event.target.value)}
                    maxLength={10}
                    required
                  />
                  <FieldDescription>Unique counter type code.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="cct_cust_counter_type_desc">Description</FieldLabel>
                  <Input
                    id="cct_cust_counter_type_desc"
                    value={String(values.cct_cust_counter_type_desc ?? "")}
                    onChange={(event) => setField("cct_cust_counter_type_desc", event.target.value)}
                    maxLength={40}
                  />
                  <FieldDescription>Counter type description.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="cct_cust_counter_type_short">Short name</FieldLabel>
                  <Input
                    id="cct_cust_counter_type_short"
                    value={String(values.cct_cust_counter_type_short ?? "")}
                    onChange={(event) => setField("cct_cust_counter_type_short", event.target.value)}
                    maxLength={30}
                  />
                  <FieldDescription>Short display name.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel>Default price code</FieldLabel>
                  <Select
                    value={String(values.cct_def_price_code ?? "")}
                    onValueChange={(value) => setField("cct_def_price_code", value)}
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
                  <FieldLabel htmlFor="cct_def_disc_code">Default discount code</FieldLabel>
                  <Input
                    id="cct_def_disc_code"
                    value={String(values.cct_def_disc_code ?? "")}
                    onChange={(event) => setField("cct_def_disc_code", event.target.value)}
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
