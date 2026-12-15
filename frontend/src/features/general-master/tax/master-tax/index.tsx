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

type Row = {
  id: string
  gt_tax_id: string
  gt_tax_desc: string | null
  gt_ppn_pct: number | null
  gt_goverment_tax: string | null
}

const excelColumns: ExcelColumn[] = [
  { key: "gt_region", header: "Region" },
  { key: "gt_entity", header: "Entity" },
  { key: "gt_branch", header: "Branch" },
  { key: "gt_tax_id", header: "Tax ID" },
  { key: "gt_tax_desc", header: "Tax Description" },
  { key: "gt_ppn_pct", header: "PPN Percent" },
  { key: "gt_gl_accoungt_ppn", header: "GL Account PPN" },
  { key: "gt_goverment_tax", header: "Government Tax" },
  { key: "gt_oth_dpp", header: "Other DPP" },
  { key: "gt_ppn_hit", header: "PPN Hit" },
]

export function MasterTaxPage() {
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
      const result = await listMasterData<Row>("master-taxes", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (error) {
      toast.add({
        title: "Could not load master taxes",
        description: error instanceof Error ? error.message : "Please try again.",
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
      if (!(await confirmDelete("Delete this tax?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("master-taxes", record.id)
        toast.add({ title: "Tax deleted", type: "success" })
        await load()
      } catch (error) {
        toast.add({
          title: "Could not delete tax",
          description: error instanceof Error ? error.message : "Please try again.",
          type: "error",
        })
      }
    },
    [load],
  )

  const columnHelper = useMemo(() => createColumnHelper<Row>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor("gt_tax_id", {
        header: "Tax ID",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("gt_tax_desc", { header: "Description" }),
      columnHelper.accessor("gt_ppn_pct", { header: "PPN %" }),
      columnHelper.accessor("gt_goverment_tax", { header: "Government Tax" }),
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
      if (editing) await updateMasterData("master-taxes", editing.id, values)
      else await createMasterData("master-taxes", values)
      toast.add({ title: editing ? "Tax updated" : "Tax created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (error) {
      toast.add({
        title: "Could not save tax",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    const result = await exportMasterData<Record<string, unknown>>("master-taxes")
    await downloadExcel(result.data, excelColumns, "master-taxes.xlsx")
  }

  function setField(name: string, value: unknown) {
    setValues((current) => ({ ...current, [name]: value }))
  }

  const textField = (name: string, label: string, maxLength: number, required = false, description?: string) => (
    <Field>
      <FieldLabel htmlFor={name}>
        {label}
        {required ? " *" : ""}
      </FieldLabel>
      <Input
        id={name}
        value={String(values[name] ?? "")}
        onChange={(event) => setField(name, event.target.value)}
        maxLength={maxLength}
        required={required}
      />
      {description ? <FieldDescription>{description}</FieldDescription> : null}
    </Field>
  )

  const flagField = (name: string, label: string) => (
    <Field>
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
      <FieldDescription>Choose Yes when this is a government tax.</FieldDescription>
    </Field>
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / TAX MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Master Tax</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "master-taxes.xlsx")}>
            <FileDownIcon />
            Template
          </Button>
          <ImportExcelDialog endpoint="master-taxes" title="Master Taxes" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon />
            Add tax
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
            placeholder="Search taxes..."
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
            <DrawerTitle>{editing ? "Edit Tax" : "Create Tax"}</DrawerTitle>
            <DrawerDescription>Configure the tax identity and PPN calculation rules.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <div className="flex flex-col gap-6">
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Tax information</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {textField(
                      "gt_tax_id",
                      "Tax ID",
                      5,
                      true,
                      "A unique code used as the tax identifier. Maximum 5 characters.",
                    )}
                    <Field>
                      <FieldLabel htmlFor="gt_tax_desc">Description</FieldLabel>
                      <Input
                        id="gt_tax_desc"
                        value={String(values.gt_tax_desc ?? "")}
                        onChange={(event) => setField("gt_tax_desc", event.target.value)}
                        maxLength={30}
                      />
                      <FieldDescription>Short tax name or description. Maximum 30 characters.</FieldDescription>
                    </Field>
                  </FieldGroup>
                </section>
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Calculation settings</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="gt_ppn_pct">PPN Percent</FieldLabel>
                      <Input
                        id="gt_ppn_pct"
                        type="number"
                        step="any"
                        value={String(values.gt_ppn_pct ?? "")}
                        onChange={(event) => setField("gt_ppn_pct", event.target.value)}
                      />
                      <FieldDescription>
                        Enter the percentage used in PPN calculations, for example 11.
                      </FieldDescription>
                    </Field>
                    {flagField("gt_goverment_tax", "Government Tax")}
                    {textField(
                      "gt_oth_dpp",
                      "Other DPP",
                      5,
                      false,
                      "Use the format number/number, for example 100/110.",
                    )}
                    <Field>
                      <FieldLabel htmlFor="gt_ppn_hit">PPN Hit</FieldLabel>
                      <Input
                        id="gt_ppn_hit"
                        type="number"
                        step="1"
                        value={String(values.gt_ppn_hit ?? "")}
                        onChange={(event) => setField("gt_ppn_hit", event.target.value)}
                      />
                      <FieldDescription>Optional calculation sequence or hit number.</FieldDescription>
                    </Field>
                  </FieldGroup>
                </section>
              </div>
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
