import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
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
import { confirmDelete } from "@/lib/confirm-delete"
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
  cc_currency_code: string
  cc_currency_desc: string | null
  cc_currency_type: string | null
  cc_upp_rate_to_home: number | null
  cc_mdl_rate_to_home: number | null
  cc_low_rate_to_home: number | null
  cc_remarks: string | null
}
const excelColumns: ExcelColumn[] = [
  { key: "cc_currency_code", header: "cc_currency_code" },
  { key: "cc_currency_desc", header: "cc_currency_desc" },
  { key: "cc_currency_type", header: "cc_currency_type" },
  { key: "cc_upp_rate_to_home", header: "cc_upp_rate_to_home" },
  { key: "cc_mdl_rate_to_home", header: "cc_mdl_rate_to_home" },
  { key: "cc_low_rate_to_home", header: "cc_low_rate_to_home" },
  { key: "cc_remarks", header: "cc_remarks" },
]
export function CurrencyMasterPage() {
  const [rows, setRows] = useState<Row[]>([]),
    [total, setTotal] = useState(0),
    [pageCount, setPageCount] = useState(1),
    [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(""),
    [searchDraft, setSearchDraft] = useState("")
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 }),
    [sorting, setSorting] = useState<SortingState>([])
  const [drawerOpen, setDrawerOpen] = useState(false),
    [editing, setEditing] = useState<Row | null>(null),
    [values, setValues] = useState<Record<string, unknown>>({}),
    [saving, setSaving] = useState(false)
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
      const result = await listMasterData<Row>("cb-currencies", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load currencies",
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
  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : {})
    setDrawerOpen(true)
  }, [])
  const removeRecord = useCallback(
    async (record: Row) => {
      if (!(await confirmDelete("Delete currency?", `${record.cc_currency_code} will be permanently deleted.`))) return
      try {
        await deleteMasterData("cb-currencies", record.id)
        toast.add({ title: "Currency deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete currency",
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
      columnHelper.accessor("cc_currency_code", {
        header: "Currency Code",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("cc_currency_desc", { header: "Description" }),
      columnHelper.accessor("cc_currency_type", { header: "Type" }),
      columnHelper.accessor("cc_mdl_rate_to_home", { header: "Middle Rate" }),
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
      if (editing) await updateMasterData("cb-currencies", editing.id, values)
      else await createMasterData("cb-currencies", values)
      toast.add({ title: editing ? "Currency updated" : "Currency created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save currency",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }
  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("cb-currencies")
      await downloadExcel(result.data, excelColumns, "cb-currencies.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export currencies",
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
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / CB MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Currency Master</h1>
          <p className="text-sm text-muted-foreground">
            Manage currency codes and exchange rates to the home currency.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "cb-currencies.xlsx")}>
            <FileDownIcon />
            Template
          </Button>
          <ImportExcelDialog endpoint="cb-currencies" title="Currencies" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon />
            Add currency
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                setPagination((current) => ({ ...current, pageIndex: 0 }))
                setSearch(searchDraft)
              }
            }}
            placeholder="Search currencies..."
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
        <DrawerContent className="!w-full !max-w-full sm:!w-[70vw] sm:!max-w-[70vw] flex h-full flex-col">
          <DrawerHeader className="border-b px-4 py-3">
            <DrawerTitle>{editing ? "Edit Currency" : "Create Currency"}</DrawerTitle>
            <DrawerDescription>Configure currency identity and exchange rates.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <div className="flex flex-col gap-6">
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Currency information</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="cc_currency_code">Currency Code *</FieldLabel>
                      <Input
                        id="cc_currency_code"
                        value={String(values.cc_currency_code ?? "")}
                        onChange={(event) => setField("cc_currency_code", event.target.value)}
                        maxLength={5}
                        required
                      />
                      <FieldDescription>Unique currency code. Maximum 5 characters.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="cc_currency_desc">Description</FieldLabel>
                      <Input
                        id="cc_currency_desc"
                        value={String(values.cc_currency_desc ?? "")}
                        onChange={(event) => setField("cc_currency_desc", event.target.value)}
                        maxLength={30}
                      />
                      <FieldDescription>Currency name or description.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="cc_currency_type">Currency Type</FieldLabel>
                      <Input
                        id="cc_currency_type"
                        value={String(values.cc_currency_type ?? "")}
                        onChange={(event) => setField("cc_currency_type", event.target.value)}
                        maxLength={1}
                      />
                      <FieldDescription>Single-character currency classification.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="cc_remarks">Remarks</FieldLabel>
                      <Input
                        id="cc_remarks"
                        value={String(values.cc_remarks ?? "")}
                        onChange={(event) => setField("cc_remarks", event.target.value)}
                        maxLength={50}
                      />
                      <FieldDescription>Optional notes about this currency.</FieldDescription>
                    </Field>
                  </FieldGroup>
                </section>
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Exchange rates to home currency</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="cc_upp_rate_to_home">Upper Rate</FieldLabel>
                      <Input
                        id="cc_upp_rate_to_home"
                        type="number"
                        step="any"
                        value={String(values.cc_upp_rate_to_home ?? "")}
                        onChange={(event) => setField("cc_upp_rate_to_home", event.target.value)}
                      />
                      <FieldDescription>Upper exchange rate to the home currency.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="cc_mdl_rate_to_home">Middle Rate</FieldLabel>
                      <Input
                        id="cc_mdl_rate_to_home"
                        type="number"
                        step="any"
                        value={String(values.cc_mdl_rate_to_home ?? "")}
                        onChange={(event) => setField("cc_mdl_rate_to_home", event.target.value)}
                      />
                      <FieldDescription>Main exchange rate used by transactions.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="cc_low_rate_to_home">Low Rate</FieldLabel>
                      <Input
                        id="cc_low_rate_to_home"
                        type="number"
                        step="any"
                        value={String(values.cc_low_rate_to_home ?? "")}
                        onChange={(event) => setField("cc_low_rate_to_home", event.target.value)}
                      />
                      <FieldDescription>Lower exchange rate to the home currency.</FieldDescription>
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
