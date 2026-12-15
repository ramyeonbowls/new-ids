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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/components/ui/toast"
import { downloadExcel, downloadExcelTemplate, type ExcelColumn } from "@/lib/excel"
import {
  createMasterData,
  deleteMasterData,
  exportMasterData,
  listMasterData,
  updateMasterData,
} from "@/lib/master-data"

type EmployeeLevelRecord = {
  id: string
  et_emp_type: string
  et_emp_desc: string | null
  et_emp_short: string | null
  et_emp_group: string | null
}

type UserGroup = {
  groupid: string
  groupname: string
}

const excelColumns: ExcelColumn[] = [
  { key: "et_emp_type", header: "et_emp_type" },
  { key: "et_emp_desc", header: "et_emp_desc" },
  { key: "et_emp_short", header: "et_emp_short" },
  { key: "et_emp_group", header: "et_emp_group" },
]

export function EmployeeLevelPage() {
  const [rows, setRows] = useState<EmployeeLevelRecord[]>([])
  const [total, setTotal] = useState(0)
  const [pageCount, setPageCount] = useState(1)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [searchDraft, setSearchDraft] = useState("")
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })
  const [sorting, setSorting] = useState<SortingState>([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<EmployeeLevelRecord | null>(null)
  const [values, setValues] = useState<Record<string, unknown>>({})
  const [groups, setGroups] = useState<UserGroup[]>([])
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
      const result = await listMasterData<EmployeeLevelRecord>("employee-levels", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load employee levels",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, search, sorting])

  const loadGroups = useCallback(async () => {
    try {
      const result = await listMasterData<UserGroup>("user-groups", new URLSearchParams({ per_page: "100" }))
      setGroups(result.data)
    } catch {
      setGroups([])
    }
  }, [])

  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 0)
    return () => window.clearTimeout(timeout)
  }, [load])

  useEffect(() => {
    const timeout = window.setTimeout(() => void loadGroups(), 0)
    return () => window.clearTimeout(timeout)
  }, [loadGroups])

  const openDrawer = useCallback((record: EmployeeLevelRecord | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : {})
    setDrawerOpen(true)
  }, [])

  const removeRecord = useCallback(
    async (record: EmployeeLevelRecord) => {
      if (!(await confirmDelete("Delete this employee level?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("employee-levels", record.id)
        toast.add({ title: "Employee level deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete employee level",
          description: cause instanceof Error ? cause.message : "Please try again.",
          type: "error",
        })
      }
    },
    [load],
  )

  const columnHelper = useMemo(() => createColumnHelper<EmployeeLevelRecord>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor("et_emp_type", {
        header: "Employee Level",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("et_emp_desc", { header: "Description" }),
      columnHelper.accessor("et_emp_short", { header: "Short Name" }),
      columnHelper.accessor("et_emp_group", { header: "User Group" }),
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
      if (editing) await updateMasterData("employee-levels", editing.id, values)
      else await createMasterData("employee-levels", values)
      toast.add({ title: editing ? "Employee level updated" : "Employee level created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save employee level",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("employee-levels")
      await downloadExcel(result.data, excelColumns, "employee-levels.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export employee levels",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SALES ORDER / EMPLOYEE</p>
          <h1 className="text-2xl font-semibold tracking-tight">Employee Level</h1>
          <p className="text-sm text-muted-foreground">Manage employee level codes and user groups.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "employee-levels.xlsx")}>
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="employee-levels" title="Employee Levels" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add level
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
            placeholder="Search employee levels..."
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
            <DrawerTitle>{editing ? "Edit Employee Level" : "Create Employee Level"}</DrawerTitle>
            <DrawerDescription>Enter employee level information.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="et_emp_type">Employee Level *</FieldLabel>
                  <Input
                    id="et_emp_type"
                    value={String(values.et_emp_type ?? "")}
                    onChange={(event) => setValues((current) => ({ ...current, et_emp_type: event.target.value }))}
                    maxLength={15}
                    required
                  />
                  <FieldDescription>Unique employee level code. Maximum 15 characters.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="et_emp_desc">Description</FieldLabel>
                  <Input
                    id="et_emp_desc"
                    value={String(values.et_emp_desc ?? "")}
                    onChange={(event) => setValues((current) => ({ ...current, et_emp_desc: event.target.value }))}
                    maxLength={50}
                  />
                  <FieldDescription>Employee level description. Maximum 50 characters.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="et_emp_short">Short Name</FieldLabel>
                  <Input
                    id="et_emp_short"
                    value={String(values.et_emp_short ?? "")}
                    onChange={(event) => setValues((current) => ({ ...current, et_emp_short: event.target.value }))}
                    maxLength={30}
                  />
                  <FieldDescription>Short employee level name. Maximum 30 characters.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="et_emp_group">User Group</FieldLabel>
                  <Select
                    value={String(values.et_emp_group ?? "")}
                    onValueChange={(value) => setValues((current) => ({ ...current, et_emp_group: value }))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select user group" />
                    </SelectTrigger>
                    <SelectContent>
                      {groups.map((group) => (
                        <SelectItem key={group.groupid} value={group.groupid}>
                          {group.groupid} - {group.groupname}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>Link this employee level to a user master group.</FieldDescription>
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
