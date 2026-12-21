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
import { Textarea } from "@/components/ui/textarea"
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
  bs_seq: number
  bs_prog_id: string
  bs_description: string | null
  [key: string]: unknown
}

const excelColumns: ExcelColumn[] = [
  { key: "bs_seq", header: "bs_seq" },
  { key: "bs_prog_id", header: "bs_prog_id" },
  { key: "bs_group", header: "bs_group" },
  { key: "bs_category", header: "bs_category" },
  { key: "bs_alias", header: "bs_alias" },
  { key: "bs_description", header: "bs_description" },
  ...Array.from({ length: 10 }, (_, index) => ({
    key: `bs_whereMajMinLike${index + 1}`,
    header: `bs_whereMajMinLike${index + 1}`,
  })),
  { key: "bs_edition", header: "bs_edition" },
  { key: "bs_remark", header: "bs_remark" },
  { key: "bs_plus_min", header: "bs_plus_min" },
]

export function ReportSetupPage() {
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
      const result = await listMasterData<Row>("gl-report-setups", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load report setup",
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
          "Delete report setup?",
          `${record.bs_prog_id} sequence ${record.bs_seq} will be permanently deleted.`,
        ))
      )
        return
      try {
        await deleteMasterData("gl-report-setups", record.id)
        toast.add({ title: "Report setup deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete report setup",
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
      columnHelper.accessor("bs_prog_id", {
        header: "Program",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.display({
        id: "program-description",
        header: "Program Description",
        cell: ({ row }) => {
          const program = row.original.bs_prog_id
          const description =
            program === "BS"
              ? "Balance Sheet"
              : program === "E"
                ? "Expense"
                : program === "IS"
                  ? "Income Statement"
                  : program
          return <span>{description}</span>
        },
      }),
      columnHelper.accessor("bs_seq", { header: "Sequence" }),
      columnHelper.accessor("bs_description", { header: "Description" }),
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

  async function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      if (editing) await updateMasterData("gl-report-setups", editing.id, values)
      else await createMasterData("gl-report-setups", values)
      toast.add({ title: editing ? "Report setup updated" : "Report setup created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save report setup",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("gl-report-setups")
      await downloadExcel(result.data, excelColumns, "gl-report-setups.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export report setup",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / GL MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Setup Parameter Report</h1>
          <p className="text-sm text-muted-foreground">
            Configure balance sheet and income statement report parameters.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "gl-report-setups.xlsx")}>
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="gl-report-setups" title="Report Setup" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add setup
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute top-1/2 left-3 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                setPagination((current) => ({ ...current, pageIndex: 0 }))
                setSearch(searchDraft)
              }
            }}
            placeholder="Search report setup..."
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
          <DrawerHeader className="border-b px-4 py-3">
            <DrawerTitle>{editing ? "Edit Report Setup" : "Create Report Setup"}</DrawerTitle>
            <DrawerDescription>Configure report identity, account filters, and calculation options.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submitReport} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <div className="flex flex-col gap-6">
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Report identity</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="bs_seq">Sequence *</FieldLabel>
                      <Input
                        id="bs_seq"
                        type="number"
                        min="0"
                        max="9999999999"
                        value={String(values.bs_seq ?? "")}
                        onChange={(event) => setField("bs_seq", event.target.value)}
                        required
                      />
                      <FieldDescription>Order of this row within the selected report program.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel>Program ID *</FieldLabel>
                      <Select
                        value={String(values.bs_prog_id ?? "")}
                        onValueChange={(value) => setField("bs_prog_id", value)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select report program" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="BS">BS - Balance Sheet</SelectItem>
                          <SelectItem value="E">E - Expense</SelectItem>
                          <SelectItem value="IS">IS - Income Statement</SelectItem>
                        </SelectContent>
                      </Select>
                      <FieldDescription>Sequence and Program ID must be unique together.</FieldDescription>
                    </Field>
                    {textField("bs_alias", "Alias", 10, false, "Short display code for the report row.")}
                  </FieldGroup>
                </section>
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Report label</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {textField("bs_group", "Group", 500, false, "Report group or section name.")}
                    {textField("bs_category", "Category", 500, false, "Category used to organize report rows.")}
                    <Field>
                      <FieldLabel htmlFor="bs_description">Description</FieldLabel>
                      <Textarea
                        id="bs_description"
                        value={String(values.bs_description ?? "")}
                        onChange={(event) => setField("bs_description", event.target.value)}
                        maxLength={500}
                      />
                      <FieldDescription>Full description shown in the report.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="bs_remark">Remark</FieldLabel>
                      <Textarea
                        id="bs_remark"
                        value={String(values.bs_remark ?? "")}
                        onChange={(event) => setField("bs_remark", event.target.value)}
                        maxLength={500}
                      />
                      <FieldDescription>Optional notes or calculation remarks.</FieldDescription>
                    </Field>
                  </FieldGroup>
                </section>
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Account filters</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {Array.from({ length: 10 }, (_, index) =>
                      textField(
                        `bs_whereMajMinLike${index + 1}`,
                        `Major/Minor Filter ${index + 1}`,
                        10,
                        false,
                        "Optional account pattern or value filter.",
                      ),
                    )}
                  </FieldGroup>
                </section>
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Calculation settings</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {textField("bs_edition", "Edition", 1, false, "Single-character edition or report variant.")}
                    {textField("bs_plus_min", "Plus / Minus", 2, false, "Calculation sign or operation value.")}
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
