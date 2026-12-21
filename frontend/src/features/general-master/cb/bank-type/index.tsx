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
  bt_bank_type_id: string
  bt_bank_type: string | null
  bt_allow_manual_txn_entry: string | null
  bt_allow_ap: string | null
  bt_allow_ar: string | null
  bt_pref_in: string | null
  bt_pref_out: string | null
}
const excelColumns: ExcelColumn[] = [
  { key: "bt_bank_type_id", header: "bt_bank_type_id" },
  { key: "bt_bank_type", header: "bt_bank_type" },
  { key: "bt_allow_manual_txn_entry", header: "bt_allow_manual_txn_entry" },
  { key: "bt_allow_ap", header: "bt_allow_ap" },
  { key: "bt_allow_ar", header: "bt_allow_ar" },
  { key: "bt_pref_in", header: "bt_pref_in" },
  { key: "bt_pref_out", header: "bt_pref_out" },
]
export function BankTypePage() {
  const [rows, setRows] = useState<Row[]>([]),
    [total, setTotal] = useState(0),
    [pageCount, setPageCount] = useState(1),
    [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(""),
    [searchDraft, setSearchDraft] = useState("")
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 }),
    [sorting, setSorting] = useState<SortingState>([])
  const [drawerOpen, setDrawerOpen] = useState(false),
    [editing, setEditing] = useState<Row | null>(null),
    [values, setValues] = useState<Record<string, unknown>>({}),
    [saving, setSaving] = useState(false)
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
      const result = await listMasterData<Row>("cb-bank-types", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load bank types",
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
      if (!(await confirmDelete("Delete bank type?", `${record.bt_bank_type_id} will be permanently deleted.`))) return
      try {
        await deleteMasterData("cb-bank-types", record.id)
        toast.add({ title: "Bank type deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete bank type",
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
      columnHelper.accessor("bt_bank_type_id", {
        header: "Bank Type ID",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("bt_bank_type", { header: "Bank Type" }),
      columnHelper.accessor("bt_allow_manual_txn_entry", { header: "Manual Entry" }),
      columnHelper.accessor("bt_allow_ap", { header: "AP" }),
      columnHelper.accessor("bt_allow_ar", { header: "AR" }),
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
      if (editing) await updateMasterData("cb-bank-types", editing.id, values)
      else await createMasterData("cb-bank-types", values)
      toast.add({ title: editing ? "Bank type updated" : "Bank type created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save bank type",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }
  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("cb-bank-types")
      await downloadExcel(result.data, excelColumns, "cb-bank-types.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export bank types",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }
  function setField(name: string, value: unknown) {
    setValues((current) => ({ ...current, [name]: value }))
  }
  const yesNoField = (name: string, label: string, description: string) => (
    <>
      <YnSwitch label={label} value={values[name]} onChange={(value) => setField(name, value)} />
      <FieldDescription>{description}</FieldDescription>
    </>
  )
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / CB MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Bank Type</h1>
          <p className="text-sm text-muted-foreground">Manage bank transaction types and account capabilities.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "cb-bank-types.xlsx")}>
            <FileDownIcon />
            Template
          </Button>
          <ImportExcelDialog endpoint="cb-bank-types" title="Bank Types" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon />
            Add bank type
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
            placeholder="Search bank types..."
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
            <DrawerTitle>{editing ? "Edit Bank Type" : "Create Bank Type"}</DrawerTitle>
            <DrawerDescription>Configure bank type identity and transaction capabilities.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <div className="flex flex-col gap-6">
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Bank type information</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="bt_bank_type_id">Bank Type ID *</FieldLabel>
                      <Input
                        id="bt_bank_type_id"
                        value={String(values.bt_bank_type_id ?? "")}
                        onChange={(event) => setField("bt_bank_type_id", event.target.value)}
                        maxLength={7}
                        required
                      />
                      <FieldDescription>Unique bank type code. Maximum 7 characters.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="bt_bank_type">Bank Type</FieldLabel>
                      <Input
                        id="bt_bank_type"
                        value={String(values.bt_bank_type ?? "")}
                        onChange={(event) => setField("bt_bank_type", event.target.value)}
                        maxLength={50}
                      />
                      <FieldDescription>Descriptive bank type name.</FieldDescription>
                    </Field>
                  </FieldGroup>
                </section>
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Transaction capabilities</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {yesNoField(
                      "bt_allow_manual_txn_entry",
                      "Manual Transaction Entry",
                      "Allow manual transaction entry for this bank type.",
                    )}
                    {yesNoField("bt_allow_ap", "Allow Accounts Payable", "Allow AP transactions for this bank type.")}
                    {yesNoField(
                      "bt_allow_ar",
                      "Allow Accounts Receivable",
                      "Allow AR transactions for this bank type.",
                    )}
                  </FieldGroup>
                </section>
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Prefices</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="bt_pref_in">Preference In</FieldLabel>
                      <Input
                        id="bt_pref_in"
                        value={String(values.bt_pref_in ?? "")}
                        onChange={(event) => setField("bt_pref_in", event.target.value)}
                        maxLength={3}
                      />
                      <FieldDescription>Incoming transaction prefix.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="bt_pref_out">Preference Out</FieldLabel>
                      <Input
                        id="bt_pref_out"
                        value={String(values.bt_pref_out ?? "")}
                        onChange={(event) => setField("bt_pref_out", event.target.value)}
                        maxLength={3}
                      />
                      <FieldDescription>Outgoing transaction prefix.</FieldDescription>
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
