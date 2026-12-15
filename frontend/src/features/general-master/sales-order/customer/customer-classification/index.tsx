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
  cc_cust_class_code: string
  cc_cust_class_desc: string | null
  cc_cust_class_short: string | null
  cc_class_limt: number | null
  cc_def_price_code: string | null
  cc_def_disc_code: string | null
}
const excelColumns: ExcelColumn[] = [
  { key: "cc_cust_class_code", header: "cc_cust_class_code" },
  { key: "cc_cust_class_desc", header: "cc_cust_class_desc" },
  { key: "cc_cust_class_short", header: "cc_cust_class_short" },
  { key: "cc_class_limt", header: "cc_class_limt" },
  { key: "cc_def_price_code", header: "cc_def_price_code" },
  { key: "cc_def_disc_code", header: "cc_def_disc_code" },
]

export function CustomerClassificationPage() {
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
      const result = await listMasterData<Row>("customer-classifications", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load classifications",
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
      if (!(await confirmDelete("Delete this customer classification?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("customer-classifications", record.id)
        toast.add({ title: "Customer classification deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete classification",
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
      columnHelper.accessor("cc_cust_class_code", {
        header: "Class Code",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("cc_cust_class_desc", { header: "Description" }),
      columnHelper.accessor("cc_cust_class_short", { header: "Short" }),
      columnHelper.accessor("cc_class_limt", { header: "Limit" }),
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
      if (editing) await updateMasterData("customer-classifications", editing.id, values)
      else await createMasterData("customer-classifications", values)
      toast.add({ title: editing ? "Classification updated" : "Classification created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save classification",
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
      const result = await importMasterData("customer-classifications", { rows })
      toast.add({ title: "Import completed", description: `${result.imported} record(s) imported.`, type: "success" })
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not import classifications",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }
  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("customer-classifications")
      await downloadExcel(result.data, excelColumns, "customer-classifications.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export classifications",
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
          <h1 className="text-2xl font-semibold tracking-tight">Customer Classification</h1>
          <p className="text-sm text-muted-foreground">Manage customer classification limits and defaults.</p>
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
            onClick={() => void downloadExcelTemplate(excelColumns, "customer-classifications.xlsx")}
          >
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="customer-classifications" title="Customer Classifications" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add classification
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
            placeholder="Search classifications..."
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
            <DrawerTitle>{editing ? "Edit Customer Classification" : "Create Customer Classification"}</DrawerTitle>
            <DrawerDescription>Enter classification fields.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="cc_cust_class_code">Classification code *</FieldLabel>
                  <Input
                    id="cc_cust_class_code"
                    value={String(values.cc_cust_class_code ?? "")}
                    onChange={(event) => setField("cc_cust_class_code", event.target.value)}
                    maxLength={10}
                    required
                  />
                  <FieldDescription>Unique classification code.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="cc_cust_class_desc">Description</FieldLabel>
                  <Input
                    id="cc_cust_class_desc"
                    value={String(values.cc_cust_class_desc ?? "")}
                    onChange={(event) => setField("cc_cust_class_desc", event.target.value)}
                    maxLength={100}
                  />
                  <FieldDescription>Classification description.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="cc_cust_class_short">Short name</FieldLabel>
                  <Input
                    id="cc_cust_class_short"
                    value={String(values.cc_cust_class_short ?? "")}
                    onChange={(event) => setField("cc_cust_class_short", event.target.value)}
                    maxLength={30}
                  />
                  <FieldDescription>Short display name.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="cc_class_limt">Class limit</FieldLabel>
                  <Input
                    id="cc_class_limt"
                    type="number"
                    value={String(values.cc_class_limt ?? "")}
                    onChange={(event) => setField("cc_class_limt", event.target.value)}
                  />
                  <FieldDescription>Numeric classification limit.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel>Default price code</FieldLabel>
                  <Select
                    value={String(values.cc_def_price_code ?? "")}
                    onValueChange={(value) => setField("cc_def_price_code", value)}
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
                  <FieldLabel htmlFor="cc_def_disc_code">Default discount code</FieldLabel>
                  <Input
                    id="cc_def_disc_code"
                    value={String(values.cc_def_disc_code ?? "")}
                    onChange={(event) => setField("cc_def_disc_code", event.target.value)}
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
