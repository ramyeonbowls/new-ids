import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import { confirmDelete } from "@/lib/confirm-delete"
import { createColumnHelper, type PaginationState, type SortingState } from "@tanstack/react-table"
import { DownloadIcon, EllipsisIcon, FileDownIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react"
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
import { ImportExcelDialog } from "@/components/import-excel-dialog"
import { downloadExcel, downloadExcelTemplate, readExcelFile, type ExcelColumn } from "@/lib/excel"
import {
  createMasterData,
  deleteMasterData,
  exportMasterData,
  importMasterData,
  listMasterData,
  updateMasterData,
} from "@/lib/master-data"

type Row = {
  id: string
  ct2_cust_type_1: string
  ct2_cust_type_2: string
  ct2_cust_desc: string | null
  ct2_cust_short: string | null
  ct2_onebill_flag: string | null
}
const excelColumns: ExcelColumn[] = [
  { key: "ct2_cust_type_1", header: "ct2_cust_type_1" },
  { key: "ct2_cust_type_2", header: "ct2_cust_type_2" },
  { key: "ct2_cust_desc", header: "ct2_cust_desc" },
  { key: "ct2_cust_short", header: "ct2_cust_short" },
  { key: "ct2_onebill_flag", header: "ct2_onebill_flag" },
]

export function CustomerTypeLevel2Page() {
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
  const [values, setValues] = useState<Record<string, unknown>>({ ct2_onebill_flag: "N" })
  const [saving, setSaving] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [typeOptions, setTypeOptions] = useState<{ value: string; label: string }[]>([])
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
      const result = await listMasterData<Row>("customer-type-level2", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load level 2 types",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, sorting, search])
  const loadTypes = useCallback(async () => {
    try {
      const result = await listMasterData<{ ct_cust_type: string; ct_cust_desc: string | null }>(
        "customer-types",
        new URLSearchParams({ page: "1", per_page: "100" }),
      )
      setTypeOptions(
        result.data.map((item) => ({
          value: item.ct_cust_type,
          label: item.ct_cust_desc ? `${item.ct_cust_type} - ${item.ct_cust_desc}` : item.ct_cust_type,
        })),
      )
    } catch (cause) {
      toast.add({
        title: "Could not load customer types",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }, [])
  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 0)
    return () => window.clearTimeout(timeout)
  }, [load])
  useEffect(() => {
    const timeout = window.setTimeout(() => void loadTypes(), 0)
    return () => window.clearTimeout(timeout)
  }, [loadTypes])
  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : { ct2_onebill_flag: "N" })
    setDrawerOpen(true)
  }, [])
  const removeRecord = useCallback(
    async (record: Row) => {
      if (!(await confirmDelete("Delete this level 2 type?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("customer-type-level2", record.id)
        toast.add({ title: "Level 2 type deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete level 2 type",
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
      columnHelper.accessor("ct2_cust_type_1", { header: "Type 1" }),
      columnHelper.accessor("ct2_cust_type_2", {
        header: "Type 2",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("ct2_cust_desc", { header: "Description" }),
      columnHelper.accessor("ct2_cust_short", { header: "Short" }),
      columnHelper.accessor("ct2_onebill_flag", { header: "One Bill" }),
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
      if (editing) await updateMasterData("customer-type-level2", editing.id, values)
      else await createMasterData("customer-type-level2", values)
      toast.add({ title: editing ? "Level 2 type updated" : "Level 2 type created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save level 2 type",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }
  async function importFile(file: File) {
    try {
      const rows = await readExcelFile(file)
      const result = await importMasterData("customer-type-level2", { rows })
      toast.add({ title: "Import completed", description: `${result.imported} record(s) imported.`, type: "success" })
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not import level 2 types",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }
  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("customer-type-level2")
      await downloadExcel(result.data, excelColumns, "customer-type-level2.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export level 2 types",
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
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SALES ORDER / CUSTOMER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Customer Type Level 2</h1>
          <p className="text-sm text-muted-foreground">Manage level 2 customer type combinations.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.xml,.csv"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) void importFile(file)
            }}
          />
          <Button
            variant="outline"
            onClick={() => void downloadExcelTemplate(excelColumns, "customer-type-level2.xlsx")}
          >
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="customer-type-level2" title="Customer Type Level 2" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add level 2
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
            placeholder="Search level 2 types..."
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
            <DrawerTitle>{editing ? "Edit Level 2 Type" : "Create Level 2 Type"}</DrawerTitle>
            <DrawerDescription>Enter level 2 customer type fields.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel>Customer Type 1 *</FieldLabel>
                  <Select
                    value={String(values.ct2_cust_type_1 ?? "")}
                    onValueChange={(value) => setField("ct2_cust_type_1", value)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select customer type" />
                    </SelectTrigger>
                    <SelectContent>
                      {typeOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>Parent customer type.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="ct2_cust_type_2">Customer Type 2 *</FieldLabel>
                  <Input
                    id="ct2_cust_type_2"
                    value={String(values.ct2_cust_type_2 ?? "")}
                    onChange={(event) => setField("ct2_cust_type_2", event.target.value)}
                    maxLength={30}
                    required
                  />
                  <FieldDescription>Level 2 customer type code.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="ct2_cust_desc">Description</FieldLabel>
                  <Input
                    id="ct2_cust_desc"
                    value={String(values.ct2_cust_desc ?? "")}
                    onChange={(event) => setField("ct2_cust_desc", event.target.value)}
                    maxLength={40}
                  />
                  <FieldDescription>Level 2 description.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="ct2_cust_short">Short name</FieldLabel>
                  <Input
                    id="ct2_cust_short"
                    value={String(values.ct2_cust_short ?? "")}
                    onChange={(event) => setField("ct2_cust_short", event.target.value)}
                    maxLength={30}
                  />
                  <FieldDescription>Short display name.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel>One Bill</FieldLabel>
                  <Select
                    value={String(values.ct2_onebill_flag ?? "N")}
                    onValueChange={(value) => setField("ct2_onebill_flag", value)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select Y or N" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Y">Yes</SelectItem>
                      <SelectItem value="N">No</SelectItem>
                    </SelectContent>
                  </Select>
                  <FieldDescription>Enable one-bill behavior.</FieldDescription>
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
