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
  kode: string
  ket: string | null
  remark_flag: "Y" | "N" | null
}

const excelColumns: ExcelColumn[] = [
  { key: "kode", header: "kode" },
  { key: "ket", header: "ket" },
  { key: "remark_flag", header: "remark_flag" },
]

export function ReasonOfCancellationPage() {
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
      const result = await listMasterData<Row>("so-reasons", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load cancellation reasons",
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
    setValues(record ? { ...record } : { remark_flag: "N" })
    setDrawerOpen(true)
  }, [])

  const removeRecord = useCallback(
    async (record: Row) => {
      if (
        !(await confirmDelete(
          "Delete cancellation reason?",
          `${record.kode} will be permanently deleted. This action cannot be undone.`,
        ))
      )
        return
      try {
        await deleteMasterData("so-reasons", record.id)
        toast.add({ title: "Cancellation reason deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete cancellation reason",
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
      columnHelper.accessor("kode", {
        header: "Reason Code",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("ket", { header: "Description" }),
      columnHelper.accessor("remark_flag", { header: "Remark Flag" }),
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
      if (editing) await updateMasterData("so-reasons", editing.id, values)
      else await createMasterData("so-reasons", values)
      toast.add({ title: editing ? "Cancellation reason updated" : "Cancellation reason created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save cancellation reason",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("so-reasons")
      await downloadExcel(result.data, excelColumns, "so-reasons.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export cancellation reasons",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SO MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Reason Of Cancellation</h1>
          <p className="text-sm text-muted-foreground">Manage cancellation reason codes and remark requirements.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "so-reasons.xlsx")}>
            <FileDownIcon />
            Template
          </Button>
          <ImportExcelDialog endpoint="so-reasons" title="Cancellation Reasons" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon />
            Add reason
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
            placeholder="Search cancellation reasons..."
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
          <DrawerHeader className="border-b px-4 py-3">
            <DrawerTitle>{editing ? "Edit Cancellation Reason" : "Create Cancellation Reason"}</DrawerTitle>
            <DrawerDescription>Configure the cancellation reason code and remark requirement.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="kode">Reason Code *</FieldLabel>
                  <Input
                    id="kode"
                    value={String(values.kode ?? "")}
                    onChange={(event) => setField("kode", event.target.value)}
                    maxLength={5}
                    required
                  />
                  <FieldDescription>Unique code. Maximum 5 characters.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="ket">Description</FieldLabel>
                  <Input
                    id="ket"
                    value={String(values.ket ?? "")}
                    onChange={(event) => setField("ket", event.target.value)}
                    maxLength={50}
                  />
                  <FieldDescription>Maximum 50 characters.</FieldDescription>
                </Field>
                <YnSwitch
                  label="Remark Required"
                  value={values.remark_flag}
                  onChange={(value) => setField("remark_flag", value)}
                />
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
