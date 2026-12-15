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
  ct5_cust_type_1: string
  ct5_cust_type_2: string
  ct5_cust_type_3: string
  ct5_cust_type_4: string
  ct5_cust_type_5: string
  ct5_cust_desc: string | null
  ct5_cust_short: string | null
  ct5_onebill_flag: string | null
}
const excelColumns: ExcelColumn[] = [
  { key: "ct5_cust_type_1", header: "ct5_cust_type_1" },
  { key: "ct5_cust_type_2", header: "ct5_cust_type_2" },
  { key: "ct5_cust_type_3", header: "ct5_cust_type_3" },
  { key: "ct5_cust_type_4", header: "ct5_cust_type_4" },
  { key: "ct5_cust_type_5", header: "ct5_cust_type_5" },
  { key: "ct5_cust_desc", header: "ct5_cust_desc" },
  { key: "ct5_cust_short", header: "ct5_cust_short" },
  { key: "ct5_onebill_flag", header: "ct5_onebill_flag" },
]

export function CustomerTypeLevel5Page() {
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
  const [values, setValues] = useState<Record<string, unknown>>({ ct5_onebill_flag: "N" })
  const [saving, setSaving] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [level4Options, setLevel4Options] = useState<
    { v1: string; v2: string; v3: string; v4: string; label: string }[]
  >([])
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
      const result = await listMasterData<Row>("customer-type-level5", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load level 5 types",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, sorting, search])
  const loadOptions = useCallback(async () => {
    try {
      const result = await listMasterData<{
        ct4_cust_type_1: string
        ct4_cust_type_2: string
        ct4_cust_type_3: string
        ct4_cust_type_4: string
        ct4_cust_desc: string | null
      }>("customer-type-level4", new URLSearchParams({ page: "1", per_page: "100" }))
      setLevel4Options(
        result.data.map((item) => ({
          v1: item.ct4_cust_type_1,
          v2: item.ct4_cust_type_2,
          v3: item.ct4_cust_type_3,
          v4: item.ct4_cust_type_4,
          label: `${item.ct4_cust_type_1} / ${item.ct4_cust_type_2} / ${item.ct4_cust_type_3} / ${item.ct4_cust_type_4}`,
        })),
      )
    } catch (cause) {
      toast.add({
        title: "Could not load level 4 options",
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
    const timeout = window.setTimeout(() => void loadOptions(), 0)
    return () => window.clearTimeout(timeout)
  }, [loadOptions])
  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : { ct5_onebill_flag: "N" })
    setDrawerOpen(true)
  }, [])
  const removeRecord = useCallback(
    async (record: Row) => {
      if (!(await confirmDelete("Delete this level 5 type?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("customer-type-level5", record.id)
        toast.add({ title: "Level 5 type deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete level 5 type",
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
      columnHelper.accessor("ct5_cust_type_1", { header: "Type 1" }),
      columnHelper.accessor("ct5_cust_type_2", { header: "Type 2" }),
      columnHelper.accessor("ct5_cust_type_3", { header: "Type 3" }),
      columnHelper.accessor("ct5_cust_type_4", { header: "Type 4" }),
      columnHelper.accessor("ct5_cust_type_5", {
        header: "Type 5",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("ct5_cust_desc", { header: "Description" }),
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
      if (editing) await updateMasterData("customer-type-level5", editing.id, values)
      else await createMasterData("customer-type-level5", values)
      toast.add({ title: editing ? "Level 5 type updated" : "Level 5 type created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save level 5 type",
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
      const result = await importMasterData("customer-type-level5", { rows })
      toast.add({ title: "Import completed", description: `${result.imported} record(s) imported.`, type: "success" })
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not import level 5 types",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }
  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("customer-type-level5")
      await downloadExcel(result.data, excelColumns, "customer-type-level5.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export level 5 types",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }
  function setField(name: string, value: unknown) {
    setValues((current) => ({ ...current, [name]: value }))
  }
  function setLevel4(value: string | null) {
    if (!value) return
    const option = level4Options.find((item) => `${item.v1}/${item.v2}/${item.v3}/${item.v4}` === value)
    if (option)
      setValues((current) => ({
        ...current,
        ct5_cust_type_1: option.v1,
        ct5_cust_type_2: option.v2,
        ct5_cust_type_3: option.v3,
        ct5_cust_type_4: option.v4,
      }))
  }
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SALES ORDER / CUSTOMER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Customer Type Level 5</h1>
          <p className="text-sm text-muted-foreground">Manage level 5 customer type combinations.</p>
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
            onClick={() => void downloadExcelTemplate(excelColumns, "customer-type-level5.xlsx")}
          >
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="customer-type-level5" title="Customer Type Level 5" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add level 5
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
            placeholder="Search level 5 types..."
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
            <DrawerTitle>{editing ? "Edit Level 5 Type" : "Create Level 5 Type"}</DrawerTitle>
            <DrawerDescription>Enter level 5 customer type fields.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel>Level 4 parent *</FieldLabel>
                  <Select
                    value={
                      values.ct5_cust_type_1 &&
                      values.ct5_cust_type_2 &&
                      values.ct5_cust_type_3 &&
                      values.ct5_cust_type_4
                        ? `${values.ct5_cust_type_1}/${values.ct5_cust_type_2}/${values.ct5_cust_type_3}/${values.ct5_cust_type_4}`
                        : ""
                    }
                    onValueChange={setLevel4}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select level 4 combination" />
                    </SelectTrigger>
                    <SelectContent>
                      {level4Options.map((option) => (
                        <SelectItem
                          key={`${option.v1}/${option.v2}/${option.v3}/${option.v4}`}
                          value={`${option.v1}/${option.v2}/${option.v3}/${option.v4}`}
                        >
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>Parent level 4 combination.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="ct5_cust_type_5">Customer Type 5 *</FieldLabel>
                  <Input
                    id="ct5_cust_type_5"
                    value={String(values.ct5_cust_type_5 ?? "")}
                    onChange={(event) => setField("ct5_cust_type_5", event.target.value)}
                    maxLength={30}
                    required
                  />
                  <FieldDescription>Level 5 customer type code.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="ct5_cust_desc">Description</FieldLabel>
                  <Input
                    id="ct5_cust_desc"
                    value={String(values.ct5_cust_desc ?? "")}
                    onChange={(event) => setField("ct5_cust_desc", event.target.value)}
                    maxLength={40}
                  />
                  <FieldDescription>Level 5 description.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="ct5_cust_short">Short name</FieldLabel>
                  <Input
                    id="ct5_cust_short"
                    value={String(values.ct5_cust_short ?? "")}
                    onChange={(event) => setField("ct5_cust_short", event.target.value)}
                    maxLength={30}
                  />
                  <FieldDescription>Short display name.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel>One Bill</FieldLabel>
                  <Select
                    value={String(values.ct5_onebill_flag ?? "N")}
                    onValueChange={(value) => setField("ct5_onebill_flag", value)}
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
