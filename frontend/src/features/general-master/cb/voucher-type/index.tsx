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
  cb_voucher_type_id: string
  cb_description: string | null
  cb_txn_type: string | null
  cb_allow_manual_txn_entry: string | null
  cb_ap_pay: string | null
  cb_ar_receipt: string | null
}
const excelColumns: ExcelColumn[] = [
  { key: "cb_voucher_type_id", header: "cb_voucher_type_id" },
  { key: "cb_description", header: "cb_description" },
  { key: "cb_txn_type", header: "cb_txn_type" },
  { key: "cb_allow_manual_txn_entry", header: "cb_allow_manual_txn_entry" },
  { key: "cb_ap_pay", header: "cb_ap_pay" },
  { key: "cb_ar_receipt", header: "cb_ar_receipt" },
]
export function VoucherTypePage() {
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
      const result = await listMasterData<Row>("cb-voucher-types", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load voucher types",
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
      if (!(await confirmDelete("Delete voucher type?", `${record.cb_voucher_type_id} will be permanently deleted.`)))
        return
      try {
        await deleteMasterData("cb-voucher-types", record.id)
        toast.add({ title: "Voucher type deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete voucher type",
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
      columnHelper.accessor("cb_voucher_type_id", {
        header: "Voucher Type ID",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("cb_description", { header: "Description" }),
      columnHelper.accessor("cb_txn_type", { header: "Transaction" }),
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
      if (editing) await updateMasterData("cb-voucher-types", editing.id, values)
      else await createMasterData("cb-voucher-types", values)
      toast.add({ title: editing ? "Voucher type updated" : "Voucher type created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save voucher type",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }
  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("cb-voucher-types")
      await downloadExcel(result.data, excelColumns, "cb-voucher-types.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export voucher types",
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
          <h1 className="text-2xl font-semibold tracking-tight">Voucher Type</h1>
          <p className="text-sm text-muted-foreground">Manage voucher transaction categories and capabilities.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "cb-voucher-types.xlsx")}>
            <FileDownIcon />
            Template
          </Button>
          <ImportExcelDialog endpoint="cb-voucher-types" title="Voucher Types" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon />
            Add voucher type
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
            placeholder="Search voucher types..."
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
            <DrawerTitle>{editing ? "Edit Voucher Type" : "Create Voucher Type"}</DrawerTitle>
            <DrawerDescription>
              Configure voucher identity, transaction type, and account permissions.
            </DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <div className="flex flex-col gap-6">
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Voucher information</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="cb_voucher_type_id">Voucher Type ID *</FieldLabel>
                      <Input
                        id="cb_voucher_type_id"
                        value={String(values.cb_voucher_type_id ?? "")}
                        onChange={(event) => setField("cb_voucher_type_id", event.target.value)}
                        maxLength={7}
                        required
                      />
                      <FieldDescription>Unique voucher type code.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="cb_description">Description</FieldLabel>
                      <Input
                        id="cb_description"
                        value={String(values.cb_description ?? "")}
                        onChange={(event) => setField("cb_description", event.target.value)}
                        maxLength={50}
                      />
                      <FieldDescription>Descriptive voucher name.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel>Transaction Type *</FieldLabel>
                      <Select
                        value={String(values.cb_txn_type ?? "")}
                        onValueChange={(value) => setField("cb_txn_type", value)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select transaction type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="R">R - Receipt</SelectItem>
                          <SelectItem value="P">P - Payment</SelectItem>
                          <SelectItem value="V">V - Void</SelectItem>
                          <SelectItem value="M">M - Memorial</SelectItem>
                        </SelectContent>
                      </Select>
                      <FieldDescription>Receipt, payment, void, or memorial transaction.</FieldDescription>
                    </Field>
                  </FieldGroup>
                </section>
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Permissions</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {yesNoField(
                      "cb_allow_manual_txn_entry",
                      "Manual Transaction Entry",
                      "Allow manual transaction entry.",
                    )}
                    {yesNoField("cb_ap_pay", "AP Payment", "Allow this voucher for AP payments.")}
                    {yesNoField("cb_ar_receipt", "AR Receipt", "Allow this voucher for AR receipts.")}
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
