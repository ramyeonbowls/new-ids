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
  bsc_batch_source: string
  bsc_batch_source_description: string
}

const flags = [
  ["bsc_password_required_flag", "Password Required"],
  ["bsc_closed_period_flag", "Closed Period"],
  ["bsc_future_period", "Future Period"],
  ["bsc_allow_interface", "Allow Interface"],
  ["bsc_allow_void", "Allow Void"],
] as const

const excelColumns: ExcelColumn[] = [
  { key: "bsc_batch_source", header: "bsc_batch_source" },
  { key: "bsc_batch_source_description", header: "bsc_batch_source_description" },
  ...flags.map(([key]) => ({ key, header: key })),
]

export function BatchSourcePage() {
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
      const result = await listMasterData<Row>("gl-batch-sources", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load batch sources",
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
      if (
        !(await confirmDelete(
          "Delete batch source?",
          `${record.bsc_batch_source} will be permanently deleted. This action cannot be undone.`,
        ))
      )
        return
      try {
        await deleteMasterData("gl-batch-sources", record.id)
        toast.add({ title: "System usage deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete batch source",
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
      columnHelper.accessor("bsc_batch_source", {
        header: "Batch Source",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("bsc_batch_source_description", { header: "Description" }),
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
      if (editing) await updateMasterData("gl-batch-sources", editing.id, values)
      else await createMasterData("gl-batch-sources", values)
      toast.add({ title: editing ? "System usage updated" : "System usage created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save batch source",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("gl-batch-sources")
      await downloadExcel(result.data, excelColumns, "gl-batch-sources.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export batch sources",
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
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / GL MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Batch Source</h1>
          <p className="text-sm text-muted-foreground">Manage GL batch source codes.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "gl-batch-sources.xlsx")}>
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="gl-batch-sources" title="Batch Sources" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add batch source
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
            placeholder="Search batch sources..."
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
          <DrawerHeader className="border-b px-4 py-2">
            <DrawerTitle>{editing ? "Edit Batch Source" : "Create Batch Source"}</DrawerTitle>
            <DrawerDescription>Enter batch source code, description, and controls.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="bsc_batch_source">Batch Source *</FieldLabel>
                  <Input
                    id="bsc_batch_source"
                    value={String(values.bsc_batch_source ?? "")}
                    onChange={(event) => setField("bsc_batch_source", event.target.value)}
                    maxLength={3}
                    required
                  />
                  <FieldDescription>Unique batch source code. Maximum 3 characters.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="bsc_batch_source_description">Description *</FieldLabel>
                  <Input
                    id="bsc_batch_source_description"
                    value={String(values.bsc_batch_source_description ?? "")}
                    onChange={(event) => setField("bsc_batch_source_description", event.target.value)}
                    maxLength={150}
                    required
                  />
                  <FieldDescription>Maximum 150 characters.</FieldDescription>
                </Field>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {flags.map(([key, label]) => (
                    <YnSwitch key={key} label={label} value={values[key]} onChange={(value) => setField(key, value)} />
                  ))}
                </div>
                <Field>
                  <FieldLabel htmlFor="bsc_executing_password">Executing Password</FieldLabel>
                  <Input
                    id="bsc_executing_password"
                    type="password"
                    autoComplete="new-password"
                    value={String(values.bsc_executing_password ?? "")}
                    onChange={(event) => setField("bsc_executing_password", event.target.value)}
                    maxLength={8}
                  />
                  <FieldDescription>Maximum 8 characters.</FieldDescription>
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
