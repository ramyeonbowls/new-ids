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
  at_account_type: string
  at_account_type_description: string | null
  at_retained_earning_flag: string | null
  at_balance_forward_flag: string | null
}

const excelColumns: ExcelColumn[] = [
  { key: "at_account_type", header: "at_account_type" },
  { key: "at_account_type_description", header: "at_account_type_description" },
  { key: "at_retained_earning_flag", header: "at_retained_earning_flag" },
  { key: "at_balance_forward_flag", header: "at_balance_forward_flag" },
]

export function AccountTypePage() {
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
      const result = await listMasterData<Row>("gl-account-types", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load account types",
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
          "Delete account type?",
          `${record.at_account_type} will be permanently deleted. This action cannot be undone.`,
        ))
      )
        return
      try {
        await deleteMasterData("gl-account-types", record.id)
        toast.add({ title: "Account type deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete account type",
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
      columnHelper.accessor("at_account_type", {
        header: "Account Type",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("at_account_type_description", { header: "Description" }),
      columnHelper.accessor("at_retained_earning_flag", { header: "Retained Earning" }),
      columnHelper.accessor("at_balance_forward_flag", { header: "Balance Forward" }),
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
      if (editing) await updateMasterData("gl-account-types", editing.id, values)
      else await createMasterData("gl-account-types", values)
      toast.add({ title: editing ? "Account type updated" : "Account type created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save account type",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("gl-account-types")
      await downloadExcel(result.data, excelColumns, "gl-account-types.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export account types",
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
          <h1 className="text-2xl font-semibold tracking-tight">Account Type</h1>
          <p className="text-sm text-muted-foreground">Manage GL account type codes and flags.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "gl-account-types.xlsx")}>
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="gl-account-types" title="Account Types" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add account type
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
            placeholder="Search account types..."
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
            <DrawerTitle>{editing ? "Edit Account Type" : "Create Account Type"}</DrawerTitle>
            <DrawerDescription>Enter account type code and flags.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="at_account_type">Account Type *</FieldLabel>
                  <Input
                    id="at_account_type"
                    value={String(values.at_account_type ?? "")}
                    onChange={(event) => setField("at_account_type", event.target.value)}
                    maxLength={3}
                    required
                  />
                  <FieldDescription>Unique GL account type code. Maximum 3 characters.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="at_account_type_description">Description</FieldLabel>
                  <Input
                    id="at_account_type_description"
                    value={String(values.at_account_type_description ?? "")}
                    onChange={(event) => setField("at_account_type_description", event.target.value)}
                    maxLength={20}
                  />
                  <FieldDescription>Maximum 20 characters.</FieldDescription>
                </Field>
                {[
                  ["at_retained_earning_flag", "Retained Earning Flag"],
                  ["at_balance_forward_flag", "Balance Forward Flag"],
                ].map(([name, label]) => (
                  <Field key={name}>
                    <FieldLabel>{label}</FieldLabel>
                    <Select value={String(values[name] ?? "")} onValueChange={(value) => setField(name, value)}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select Y or N" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Y">Yes</SelectItem>
                        <SelectItem value="N">No</SelectItem>
                      </SelectContent>
                    </Select>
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
