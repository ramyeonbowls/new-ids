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

type Row = {
  id: string
  ci_cust_industry: string
  ci_cust_industry_desc: string | null
  ci_cust_industry_short: string | null
}
const excelColumns: ExcelColumn[] = [
  { key: "ci_cust_industry", header: "ci_cust_industry" },
  { key: "ci_cust_industry_desc", header: "ci_cust_industry_desc" },
  { key: "ci_cust_industry_short", header: "ci_cust_industry_short" },
]

export function CustomerIndustryPage() {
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
      const result = await listMasterData<Row>("customer-industries", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load industries",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, sorting, search])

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
      if (!(await confirmDelete("Delete this industry?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("customer-industries", record.id)
        toast.add({ title: "Industry deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete industry",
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
      columnHelper.accessor("ci_cust_industry", {
        header: "Industry",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("ci_cust_industry_desc", { header: "Description" }),
      columnHelper.accessor("ci_cust_industry_short", { header: "Short" }),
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
      if (editing) await updateMasterData("customer-industries", editing.id, values)
      else await createMasterData("customer-industries", values)
      toast.add({ title: editing ? "Industry updated" : "Industry created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save industry",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("customer-industries")
      await downloadExcel(result.data, excelColumns, "customer-industries.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export industries",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SALES ORDER / CUSTOMER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Customer Industry</h1>
          <p className="text-sm text-muted-foreground">Manage customer industries.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => void downloadExcelTemplate(excelColumns, "customer-industries.xlsx")}
          >
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="customer-industries" title="Customer Industries" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add industry
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                setPagination((current) => ({ ...current, pageIndex: 0 }))
                setSearch(searchDraft)
              }
            }}
            placeholder="Search industries..."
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
            <DrawerTitle>{editing ? "Edit Customer Industry" : "Create Customer Industry"}</DrawerTitle>
            <DrawerDescription>Enter industry fields.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="ci_cust_industry">Industry code *</FieldLabel>
                  <Input
                    id="ci_cust_industry"
                    value={String(values.ci_cust_industry ?? "")}
                    onChange={(event) => setValues((current) => ({ ...current, ci_cust_industry: event.target.value }))}
                    maxLength={10}
                    required
                  />
                  <FieldDescription>Unique industry code.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="ci_cust_industry_desc">Description</FieldLabel>
                  <Input
                    id="ci_cust_industry_desc"
                    value={String(values.ci_cust_industry_desc ?? "")}
                    onChange={(event) =>
                      setValues((current) => ({ ...current, ci_cust_industry_desc: event.target.value }))
                    }
                    maxLength={40}
                  />
                  <FieldDescription>Industry description.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="ci_cust_industry_short">Short name</FieldLabel>
                  <Input
                    id="ci_cust_industry_short"
                    value={String(values.ci_cust_industry_short ?? "")}
                    onChange={(event) =>
                      setValues((current) => ({ ...current, ci_cust_industry_short: event.target.value }))
                    }
                    maxLength={30}
                  />
                  <FieldDescription>Short industry name.</FieldDescription>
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
