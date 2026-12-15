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

type Row = { id: string; adb_book_id: string; adb_description: string | null; adb_type_id: string | null }
type AddressBookType = { adb_type_id: string; adb_type_description: string | null }

const excelColumns: ExcelColumn[] = [
  { key: "adb_book_id", header: "adb_book_id" },
  { key: "adb_description", header: "adb_description" },
  { key: "adb_type_id", header: "adb_type_id" },
]

export function AddressBookPage() {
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
  const [types, setTypes] = useState<AddressBookType[]>([])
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
      const result = await listMasterData<Row>("gl-address-books", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load address books",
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
      void listMasterData<AddressBookType>("gl-address-book-types", new URLSearchParams({ per_page: "100" }))
        .then((result) => setTypes(result.data))
        .catch(() => setTypes([]))
    }, 0)
    return () => window.clearTimeout(timeout)
  }, [])

  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : {})
    setDrawerOpen(true)
  }, [])

  const removeRecord = useCallback(
    async (record: Row) => {
      if (
        !(await confirmDelete(
          "Delete address book?",
          `${record.adb_book_id} will be permanently deleted. This action cannot be undone.`,
        ))
      )
        return
      try {
        await deleteMasterData("gl-address-books", record.id)
        toast.add({ title: "Address book deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete address book",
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
      columnHelper.accessor("adb_book_id", {
        header: "Book ID",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("adb_description", { header: "Description" }),
      columnHelper.accessor("adb_type_id", { header: "Type ID" }),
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
      if (editing) await updateMasterData("gl-address-books", editing.id, values)
      else await createMasterData("gl-address-books", values)
      toast.add({ title: editing ? "Address book updated" : "Address book created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save address book",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    const result = await exportMasterData<Record<string, unknown>>("gl-address-books")
    await downloadExcel(result.data, excelColumns, "gl-address-books.xlsx")
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / GL MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Address Book</h1>
          <p className="text-sm text-muted-foreground">Manage address book IDs and descriptions.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "gl-address-books.xlsx")}>
            <FileDownIcon />
            Template
          </Button>
          <ImportExcelDialog endpoint="gl-address-books" title="Address Books" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon />
            Add address book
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
            placeholder="Search address books..."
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
            <DrawerTitle>{editing ? "Edit Address Book" : "Create Address Book"}</DrawerTitle>
            <DrawerDescription>Enter address book information.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="adb_book_id">Book ID *</FieldLabel>
                  <Input
                    id="adb_book_id"
                    value={String(values.adb_book_id ?? "")}
                    onChange={(event) => setValues((current) => ({ ...current, adb_book_id: event.target.value }))}
                    maxLength={6}
                    required
                  />
                  <FieldDescription>Maximum 6 characters.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="adb_description">Description</FieldLabel>
                  <Input
                    id="adb_description"
                    value={String(values.adb_description ?? "")}
                    onChange={(event) => setValues((current) => ({ ...current, adb_description: event.target.value }))}
                    maxLength={150}
                  />
                  <FieldDescription>Maximum 150 characters.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel>Address Book Type</FieldLabel>
                  <Select
                    value={String(values.adb_type_id ?? "")}
                    onValueChange={(value) => setValues((current) => ({ ...current, adb_type_id: value }))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select address book type" />
                    </SelectTrigger>
                    <SelectContent>
                      {types.map((type) => (
                        <SelectItem key={type.adb_type_id} value={type.adb_type_id}>
                          {type.adb_type_id}
                          {type.adb_type_description ? ` - ${type.adb_type_description}` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>Linked to Address Book Type master.</FieldDescription>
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
