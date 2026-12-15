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
  ct_cust_type: string
  ct_cust_desc: string | null
  ct_cust_short: string | null
  ct_def_price_code: string | null
  ct_def_disc_code: string | null
  ct_cust_title: string | null
  ct_cust_tolerance: number | null
}
type Option = { value: string; label: string }

const excelColumns: ExcelColumn[] = [
  { key: "ct_cust_type", header: "ct_cust_type" },
  { key: "ct_cust_desc", header: "ct_cust_desc" },
  { key: "ct_cust_short", header: "ct_cust_short" },
  { key: "ct_def_price_code", header: "ct_def_price_code" },
  { key: "ct_def_disc_code", header: "ct_def_disc_code" },
  { key: "ct_cust_title", header: "ct_cust_title" },
  { key: "ct_cust_tolerance", header: "ct_cust_tolerance" },
]

export function CustomerTypePage() {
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
  const [priceOptions, setPriceOptions] = useState<Option[]>([])
  const [titleOptions, setTitleOptions] = useState<Option[]>([])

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
      const result = await listMasterData<Row>("customer-types", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load customer types",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, sorting, search])
  const loadOptions = useCallback(async () => {
    try {
      const [prices, titles] = await Promise.all([
        listMasterData<{ ipc_code: string; ipc_desc: string | null }>(
          "price-types",
          new URLSearchParams({ page: "1", per_page: "100" }),
        ),
        listMasterData<{ ct_cust_title_code: string; ct_cust_title: string | null }>(
          "customer-titles",
          new URLSearchParams({ page: "1", per_page: "100" }),
        ),
      ])
      setPriceOptions(
        prices.data.map((item) => ({
          value: item.ipc_code,
          label: item.ipc_desc ? `${item.ipc_code} - ${item.ipc_desc}` : item.ipc_code,
        })),
      )
      setTitleOptions(
        titles.data.map((item) => ({
          value: item.ct_cust_title_code,
          label: item.ct_cust_title ? `${item.ct_cust_title_code} - ${item.ct_cust_title}` : item.ct_cust_title_code,
        })),
      )
    } catch (cause) {
      toast.add({
        title: "Could not load relation options",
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
      if (!(await confirmDelete("Delete this customer type?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("customer-types", record.id)
        toast.add({ title: "Customer type deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete customer type",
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
      columnHelper.accessor("ct_cust_type", {
        header: "Type",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("ct_cust_desc", { header: "Description" }),
      columnHelper.accessor("ct_cust_short", { header: "Short" }),
      columnHelper.accessor("ct_def_price_code", { header: "Price Code" }),
      columnHelper.accessor("ct_cust_title", { header: "Title" }),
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
      if (editing) await updateMasterData("customer-types", editing.id, values)
      else await createMasterData("customer-types", values)
      toast.add({ title: editing ? "Customer type updated" : "Customer type created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save customer type",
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
      const result = await importMasterData("customer-types", { rows })
      toast.add({
        title: "Import completed",
        description: `${result.imported} customer type(s) imported successfully.`,
        type: "success",
      })
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not import customer types",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }
  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("customer-types")
      await downloadExcel(result.data, excelColumns, "customer-types.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export customer types",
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
          <h1 className="text-2xl font-semibold tracking-tight">Customer Type</h1>
          <p className="text-sm text-muted-foreground">Manage customer type master data.</p>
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
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "customer-types.xlsx")}>
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="customer-types" title="Customer Types" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add customer type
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
            placeholder="Search customer types..."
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
            <DrawerTitle>{editing ? "Edit Customer Type" : "Create Customer Type"}</DrawerTitle>
            <DrawerDescription>
              Configure the customer type code, display details, and default master references.
            </DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <div className="flex flex-col gap-6">
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Customer type information</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="ct_cust_type">Customer type *</FieldLabel>
                      <Input
                        id="ct_cust_type"
                        value={String(values.ct_cust_type ?? "")}
                        onChange={(event) => setField("ct_cust_type", event.target.value)}
                        maxLength={12}
                        required
                      />
                      <FieldDescription>Unique customer type code. Maximum 12 characters.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="ct_cust_desc">Description</FieldLabel>
                      <Input
                        id="ct_cust_desc"
                        value={String(values.ct_cust_desc ?? "")}
                        onChange={(event) => setField("ct_cust_desc", event.target.value)}
                        maxLength={40}
                      />
                      <FieldDescription>Business name or description for this customer type.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="ct_cust_short">Short name</FieldLabel>
                      <Input
                        id="ct_cust_short"
                        value={String(values.ct_cust_short ?? "")}
                        onChange={(event) => setField("ct_cust_short", event.target.value)}
                        maxLength={30}
                      />
                      <FieldDescription>Short display name used in lists and reports.</FieldDescription>
                    </Field>
                  </FieldGroup>
                </section>
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Default references</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel>Default price code</FieldLabel>
                      <Select
                        value={String(values.ct_def_price_code ?? "")}
                        onValueChange={(value) => setField("ct_def_price_code", value)}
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
                      <FieldDescription>Applied as the default price type for this customer type.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="ct_def_disc_code">Default discount code</FieldLabel>
                      <Input
                        id="ct_def_disc_code"
                        value={String(values.ct_def_disc_code ?? "")}
                        onChange={(event) => setField("ct_def_disc_code", event.target.value)}
                        maxLength={10}
                      />
                      <FieldDescription>Discount code automatically assigned where applicable.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel>Customer title</FieldLabel>
                      <Select
                        value={String(values.ct_cust_title ?? "")}
                        onValueChange={(value) => setField("ct_cust_title", value)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select customer title" />
                        </SelectTrigger>
                        <SelectContent>
                          {titleOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldDescription>Title reference used for customers in this type.</FieldDescription>
                    </Field>
                  </FieldGroup>
                </section>
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Tolerance</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="ct_cust_tolerance">Tolerance</FieldLabel>
                      <Input
                        id="ct_cust_tolerance"
                        type="number"
                        value={String(values.ct_cust_tolerance ?? "")}
                        onChange={(event) => setField("ct_cust_tolerance", event.target.value)}
                      />
                      <FieldDescription>Allowed variance amount or quantity for this customer type.</FieldDescription>
                    </Field>
                  </FieldGroup>
                </section>
              </div>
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
