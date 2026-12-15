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
  em_expedisi_code: string
  em_expedisi_name: string | null
  em_expedisi_full_name: string | null
  em_expedisi_type: string | null
  em_address1: string | null
  em_address2: string | null
  em_address3: string | null
  em_address4: string | null
  em_city: string | null
  em_phone: string | null
  em_contact_person: string | null
  em_email_name: string | null
}

const excelColumns: ExcelColumn[] = [
  { key: "em_expedisi_code", header: "em_expedisi_code" },
  { key: "em_expedisi_name", header: "em_expedisi_name" },
  { key: "em_expedisi_full_name", header: "em_expedisi_full_name" },
  { key: "em_expedisi_type", header: "em_expedisi_type" },
  { key: "em_address1", header: "em_address1" },
  { key: "em_address2", header: "em_address2" },
  { key: "em_address3", header: "em_address3" },
  { key: "em_address4", header: "em_address4" },
  { key: "em_city", header: "em_city" },
  { key: "em_phone", header: "em_phone" },
  { key: "em_contact_person", header: "em_contact_person" },
  { key: "em_email_name", header: "em_email_name" },
]

export function ExpedisiMasterPage() {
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
      const result = await listMasterData<Row>("expedisi-masters", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load expedisi masters",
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
      if (!(await confirmDelete("Delete this expedisi master?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("expedisi-masters", record.id)
        toast.add({ title: "Expedisi master deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete expedisi master",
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
      columnHelper.accessor("em_expedisi_code", {
        header: "Expedisi Code",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("em_expedisi_name", { header: "Name" }),
      columnHelper.accessor("em_city", { header: "City" }),
      columnHelper.accessor("em_phone", { header: "Phone" }),
      columnHelper.accessor("em_contact_person", { header: "Contact Person" }),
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
      if (editing) await updateMasterData("expedisi-masters", editing.id, values)
      else await createMasterData("expedisi-masters", values)
      toast.add({ title: editing ? "Expedisi master updated" : "Expedisi master created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save expedisi master",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("expedisi-masters")
      await downloadExcel(result.data, excelColumns, "expedisi-masters.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export expedisi masters",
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
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SALES ORDER / EXPEDISI</p>
          <h1 className="text-2xl font-semibold tracking-tight">Expedisi Master</h1>
          <p className="text-sm text-muted-foreground">Manage expedisi code and contact information.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "expedisi-masters.xlsx")}>
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="expedisi-masters" title="Expedisi Masters" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add expedisi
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
            placeholder="Search expedisi..."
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
            <DrawerTitle>{editing ? "Edit Expedisi Master" : "Create Expedisi Master"}</DrawerTitle>
            <DrawerDescription>Enter expedisi identity and contact details.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[
                  { name: "em_expedisi_code", label: "Expedisi Code", required: true, maxLength: 25 },
                  { name: "em_expedisi_name", label: "Short Name", maxLength: 50 },
                  { name: "em_expedisi_full_name", label: "Full Name", maxLength: 255 },
                  { name: "em_expedisi_type", label: "Expedisi Type", maxLength: 20 },
                  { name: "em_address1", label: "Address 1", maxLength: 100 },
                  { name: "em_address2", label: "Address 2", maxLength: 100 },
                  { name: "em_address3", label: "Address 3", maxLength: 100 },
                  { name: "em_address4", label: "Address 4", maxLength: 100 },
                  { name: "em_city", label: "City", maxLength: 50 },
                  { name: "em_phone", label: "Phone", maxLength: 50 },
                  { name: "em_contact_person", label: "Contact Person", maxLength: 50 },
                  { name: "em_email_name", label: "Email", maxLength: 50, type: "email" },
                ].map((field) => (
                  <Field key={field.name}>
                    <FieldLabel htmlFor={field.name}>
                      {field.label}
                      {field.required ? " *" : ""}
                    </FieldLabel>
                    <Input
                      id={field.name}
                      type={field.type ?? "text"}
                      value={String(values[field.name] ?? "")}
                      onChange={(event) => setField(field.name, event.target.value)}
                      maxLength={field.maxLength}
                      required={field.required}
                    />
                    <FieldDescription>Maximum {field.maxLength} characters.</FieldDescription>
                  </Field>
                ))}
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
