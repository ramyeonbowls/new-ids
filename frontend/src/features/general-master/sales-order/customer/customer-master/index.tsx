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

import { CustomerRoutes, CustomerSections } from "./customer-form"
import { defaults, header, tabs, type Options, type Values } from "./fields"

type Row = Values & {
  id: string
  cm_cust_code1: string
}

const excelColumns: ExcelColumn[] = [
  "cm_cust_code1",
  "cm_region",
  "cm_entity",
  "cm_branch",
  "cm_cust_name",
  "cm_cust_short_name",
  "cm_cust_type",
  "cm_cust_group",
  "cm_cust_top_id",
  "cm_cust_currency",
  "cm_cust_active_flag",
  "cm_ship_address1",
  "cm_ship_city",
  "cm_ship_phone",
].map((key) => ({ key, header: key }))

export function CustomerMasterPage() {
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
  const [values, setValues] = useState<Values>(defaults)
  const [options, setOptions] = useState<Options>({})
  const [tab, setTab] = useState(tabs[0].title)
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
      const result = await listMasterData<Row>("customer-masters", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load customers",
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

  const loadOptions = useCallback(async () => {
    const token = sessionStorage.getItem("ids.auth.token")
    try {
      const response = await fetch("/api/customer-masters/options", {
        headers: { Accept: "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message ?? "Could not load customer options.")
      setOptions(data)
    } catch (cause) {
      toast.add({
        title: "Could not load customer options",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }, [])

  const openDrawer = useCallback(
    (record: Row | null = null) => {
      setEditing(record)
      setValues(record ? { ...record } : defaults)
      setTab(tabs[0].title)
      void loadOptions()
      setDrawerOpen(true)
    },
    [loadOptions],
  )

  const removeRecord = useCallback(
    async (record: Row) => {
      if (!(await confirmDelete("Delete this customer?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("customer-masters", record.id)
        toast.add({ title: "Customer deleted", type: "success" })
        await load()
      } catch {
        // The request helper already shows the server message.
      }
    },
    [load],
  )

  const columnHelper = useMemo(() => createColumnHelper<Row>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor("cm_cust_code1", {
        header: "Customer ID",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      ...[
        ["cm_cust_name", "Name"],
        ["cm_region", "Region"],
        ["cm_entity", "Entity"],
        ["cm_branch", "Branch"],
        ["cm_cust_type", "Type Outlet"],
        ["cm_cust_active_flag", "Active"],
      ].map(([key, title]) => columnHelper.accessor((row) => String(row[key] ?? ""), { id: key, header: title })),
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
      if (editing) await updateMasterData("customer-masters", editing.id, values)
      else await createMasterData("customer-masters", values)
      toast.add({ title: editing ? "Customer updated" : "Customer created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch {
      // The request helper already shows the validation errors.
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    const result = await exportMasterData<Record<string, unknown>>("customer-masters")
    await downloadExcel(result.data, excelColumns, "customer-masters.xlsx")
  }

  const onChange = (changes: Values) => setValues((current) => ({ ...current, ...changes }))
  const activeTab = tabs.find((item) => item.title === tab) ?? tabs[0]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SALES ORDER / CUSTOMER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Customer Master</h1>
          <p className="text-sm text-muted-foreground">
            Manage customer identity, classification, tax, addresses, and salesman routes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "customer-masters.xlsx")}>
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="customer-masters" title="Customer Masters" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add customer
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
            placeholder="Search customers..."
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
        <DrawerContent className="!w-full !max-w-full sm:!w-[78vw] sm:!max-w-[78vw] flex h-full flex-col">
          <DrawerHeader className="border-b px-4 py-2">
            <DrawerTitle>{editing ? "Edit Customer" : "Create Customer"}</DrawerTitle>
            <DrawerDescription>Fields marked * are required.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-5">
              <CustomerSections sections={header} values={values} options={options} onChange={onChange} />
              <div className="flex flex-wrap gap-2 border-b pb-2" role="tablist">
                {tabs.map((item) => (
                  <Button
                    key={item.title}
                    type="button"
                    role="tab"
                    aria-selected={item.title === tab}
                    variant={item.title === tab ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setTab(item.title)}
                  >
                    {item.title}
                  </Button>
                ))}
              </div>
              {activeTab.title === "Salesman Route" ? (
                <CustomerRoutes values={values} options={options} onChange={onChange} />
              ) : (
                <CustomerSections sections={activeTab.sections} values={values} options={options} onChange={onChange} />
              )}
            </div>
            <DrawerFooter className="flex-row justify-end border-t">
              <Button type="button" variant="outline" onClick={() => setDrawerOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
