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
  mat_materai_val: number
  mat_amt_from: number | null
  mat_amt_to: number | null
  mat_flag: string | null
}

const excelColumns: ExcelColumn[] = [
  { key: "mat_materai_val", header: "mat_materai_val" },
  { key: "mat_amt_from", header: "mat_amt_from" },
  { key: "mat_amt_to", header: "mat_amt_to" },
  { key: "mat_flag", header: "mat_flag" },
]

const formatAmount = (value: number | null) => (value === null ? "-" : value.toLocaleString("id-ID"))

export function MateraiPage() {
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
      const result = await listMasterData<Row>("ar-materai", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load biaya materai",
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
          "Delete biaya materai?",
          `Materai ${formatAmount(record.mat_materai_val)} will be permanently deleted. This action cannot be undone.`,
        ))
      )
        return
      try {
        await deleteMasterData("ar-materai", record.id)
        toast.add({ title: "Biaya materai deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete biaya materai",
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
      columnHelper.accessor("mat_materai_val", {
        header: "Nilai Materai",
        cell: (info) => <span className="font-medium">{formatAmount(info.getValue())}</span>,
      }),
      columnHelper.accessor("mat_amt_from", { header: "Amount From", cell: (info) => formatAmount(info.getValue()) }),
      columnHelper.accessor("mat_amt_to", { header: "Amount To", cell: (info) => formatAmount(info.getValue()) }),
      columnHelper.accessor("mat_flag", { header: "Flag" }),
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
      if (editing) await updateMasterData("ar-materai", editing.id, values)
      else await createMasterData("ar-materai", values)
      toast.add({ title: editing ? "Biaya materai updated" : "Biaya materai created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save biaya materai",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("ar-materai")
      await downloadExcel(result.data, excelColumns, "ar-materai.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export biaya materai",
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
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / AR MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Biaya Materai</h1>
          <p className="text-sm text-muted-foreground">Manage stamp duty values by amount range.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "ar-materai.xlsx")}>
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="ar-materai" title="Biaya Materai" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add biaya materai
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
            placeholder="Search biaya materai..."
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
            <DrawerTitle>{editing ? "Edit Biaya Materai" : "Create Biaya Materai"}</DrawerTitle>
            <DrawerDescription>Enter the stamp duty value and amount range.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="mat_materai_val">Nilai Materai *</FieldLabel>
                  <Input
                    id="mat_materai_val"
                    type="number"
                    min={0}
                    step="any"
                    value={String(values.mat_materai_val ?? "")}
                    onChange={(event) => setField("mat_materai_val", event.target.value)}
                    required
                  />
                  <FieldDescription>Must be unique.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="mat_amt_from">Amount From</FieldLabel>
                  <Input
                    id="mat_amt_from"
                    type="number"
                    min={0}
                    step="any"
                    value={String(values.mat_amt_from ?? "")}
                    onChange={(event) => setField("mat_amt_from", event.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="mat_amt_to">Amount To</FieldLabel>
                  <Input
                    id="mat_amt_to"
                    type="number"
                    min={0}
                    step="any"
                    value={String(values.mat_amt_to ?? "")}
                    onChange={(event) => setField("mat_amt_to", event.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="mat_flag">Flag</FieldLabel>
                  <Input
                    id="mat_flag"
                    maxLength={1}
                    value={String(values.mat_flag ?? "")}
                    onChange={(event) => setField("mat_flag", event.target.value)}
                  />
                  <FieldDescription>Maximum 1 character.</FieldDescription>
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
