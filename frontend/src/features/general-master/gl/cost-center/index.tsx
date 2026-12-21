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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { YnSwitch } from "@/components/ui/yn-switch"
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
  msc_code: string
  msc_desc: string | null
  msc_depart: string | null
  msc_businis_area: string | null
  msc_curr_id: string | null
  msc_profit_center: string | null
  msc_status: "Y" | "N" | null
}

type Currency = {
  cc_currency_code: string
  cc_currency_desc: string | null
}

const excelColumns: ExcelColumn[] = [
  { key: "msc_code", header: "msc_code" },
  { key: "msc_desc", header: "msc_desc" },
  { key: "msc_depart", header: "msc_depart" },
  { key: "msc_businis_area", header: "msc_businis_area" },
  { key: "msc_curr_id", header: "msc_curr_id" },
  { key: "msc_profit_center", header: "msc_profit_center" },
  { key: "msc_status", header: "msc_status" },
]

export function CostCenterPage() {
  const [rows, setRows] = useState<Row[]>([])
  const [total, setTotal] = useState(0)
  const [pageCount, setPageCount] = useState(1)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [searchDraft, setSearchDraft] = useState("")
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 })
  const [sorting, setSorting] = useState<SortingState>([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<Row | null>(null)
  const [values, setValues] = useState<Record<string, unknown>>({})
  const [currencies, setCurrencies] = useState<Currency[]>([])
  const [saving, setSaving] = useState(false)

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
      const result = await listMasterData<Row>("gl-cost-centers", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load cost centers",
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
      void listMasterData<Currency>("cb-currencies", new URLSearchParams({ per_page: "100" }))
        .then((result) => setCurrencies(result.data))
        .catch(() => setCurrencies([]))
    }, 0)
    return () => window.clearTimeout(timeout)
  }, [])

  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : { msc_status: "Y" })
    setDrawerOpen(true)
  }, [])

  const removeRecord = useCallback(
    async (record: Row) => {
      if (
        !(await confirmDelete(
          "Delete cost center?",
          `${record.msc_code} will be permanently deleted. This action cannot be undone.`,
        ))
      ) {
        return
      }
      try {
        await deleteMasterData("gl-cost-centers", record.id)
        toast.add({ title: "Cost center deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete cost center",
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
      columnHelper.accessor("msc_code", {
        header: "Cost Center",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("msc_desc", { header: "Description" }),
      columnHelper.accessor("msc_depart", { header: "Department" }),
      columnHelper.accessor("msc_curr_id", { header: "Currency" }),
      columnHelper.accessor("msc_profit_center", { header: "Profit Center" }),
      columnHelper.accessor("msc_status", { header: "Status" }),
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

  function setField(name: string, value: unknown) {
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await updateMasterData("gl-cost-centers", editing.id, values)
      } else {
        await createMasterData("gl-cost-centers", values)
      }
      toast.add({ title: editing ? "Cost center updated" : "Cost center created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save cost center",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("gl-cost-centers")
      await downloadExcel(result.data, excelColumns, "gl-cost-centers.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export cost centers",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / GL MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Cost Center</h1>
          <p className="text-sm text-muted-foreground">
            Manage cost center identity, organization, and reporting attributes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "gl-cost-centers.xlsx")}>
            <FileDownIcon />
            Template
          </Button>
          <ImportExcelDialog endpoint="gl-cost-centers" title="Cost Centers" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon />
            Add cost center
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
            placeholder="Search cost centers..."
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
            <DrawerTitle>{editing ? "Edit Cost Center" : "Create Cost Center"}</DrawerTitle>
            <DrawerDescription>Configure the cost center code and organizational attributes.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <div className="flex flex-col gap-6">
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Cost center identity</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="msc_code">Cost Center Code *</FieldLabel>
                      <Input
                        id="msc_code"
                        value={String(values.msc_code ?? "")}
                        onChange={(event) => setField("msc_code", event.target.value)}
                        maxLength={10}
                        required
                      />
                      <FieldDescription>Unique code. Maximum 10 characters.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="msc_desc">Description</FieldLabel>
                      <Input
                        id="msc_desc"
                        value={String(values.msc_desc ?? "")}
                        onChange={(event) => setField("msc_desc", event.target.value)}
                        maxLength={50}
                      />
                      <FieldDescription>Descriptive name of the cost center.</FieldDescription>
                    </Field>
                  </FieldGroup>
                </section>

                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Organization and reporting</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="msc_depart">Department</FieldLabel>
                      <Input
                        id="msc_depart"
                        value={String(values.msc_depart ?? "")}
                        onChange={(event) => setField("msc_depart", event.target.value)}
                        maxLength={25}
                      />
                      <FieldDescription>Owning department or responsibility area.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="msc_businis_area">Business Area</FieldLabel>
                      <Input
                        id="msc_businis_area"
                        value={String(values.msc_businis_area ?? "")}
                        onChange={(event) => setField("msc_businis_area", event.target.value)}
                        maxLength={5}
                      />
                      <FieldDescription>Maximum 5 characters.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel>Currency</FieldLabel>
                      <Select
                        value={String(values.msc_curr_id ?? "")}
                        onValueChange={(value) => setField("msc_curr_id", value)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select currency" />
                        </SelectTrigger>
                        <SelectContent>
                          {currencies.map((currency) => (
                            <SelectItem key={currency.cc_currency_code} value={currency.cc_currency_code}>
                              {currency.cc_currency_code}
                              {currency.cc_currency_desc ? ` - ${currency.cc_currency_desc}` : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldDescription>Currency used by this cost center.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="msc_profit_center">Profit Center</FieldLabel>
                      <Input
                        id="msc_profit_center"
                        value={String(values.msc_profit_center ?? "")}
                        onChange={(event) => setField("msc_profit_center", event.target.value)}
                        maxLength={10}
                      />
                      <FieldDescription>Optional profit center code.</FieldDescription>
                    </Field>
                    <YnSwitch
                      label="Active Status"
                      value={values.msc_status}
                      onChange={(value) => setField("msc_status", value)}
                    />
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
