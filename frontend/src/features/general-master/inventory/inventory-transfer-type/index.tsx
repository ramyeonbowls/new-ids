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
  itt_transfer_txn_type_code: string
  itt_transfer_txn_type_description: string | null
  itt_approval_flag: string | null
  itt_appr_emp_type: string | null
}
type StockTransactionType = { tt_txn_type_code: string; tt_txn_type_description: string | null }
type EmployeeLevel = { et_emp_type: string; et_emp_desc: string | null }
const excelColumns: ExcelColumn[] = [
  { key: "itt_transfer_txn_type_code", header: "itt_transfer_txn_type_code" },
  { key: "itt_transfer_txn_type_description", header: "itt_transfer_txn_type_description" },
  { key: "itt_approval_flag", header: "itt_approval_flag" },
  { key: "itt_ontime_issued", header: "itt_ontime_issued" },
  { key: "itt_txn_type_out_from_org_wh", header: "itt_txn_type_out_from_org_wh" },
  { key: "itt_txn_type_pod_from_dest_wh", header: "itt_txn_type_pod_from_dest_wh" },
  { key: "itt_txn_type_in_to_dest_wh", header: "itt_txn_type_in_to_dest_wh" },
  { key: "itt_txn_type_cancel", header: "itt_txn_type_cancel" },
  { key: "itt_txn_type_cancel_pod", header: "itt_txn_type_cancel_pod" },
  { key: "itt_appr_emp_type", header: "itt_appr_emp_type" },
]
export function InventoryTransferTypePage() {
  const [rows, setRows] = useState<Row[]>([]),
    [total, setTotal] = useState(0),
    [pageCount, setPageCount] = useState(1),
    [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(""),
    [searchDraft, setSearchDraft] = useState(""),
    [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 }),
    [sorting, setSorting] = useState<SortingState>([])
  const [drawerOpen, setDrawerOpen] = useState(false),
    [editing, setEditing] = useState<Row | null>(null),
    [values, setValues] = useState<Record<string, unknown>>({}),
    [saving, setSaving] = useState(false),
    [stockTransactionTypes, setStockTransactionTypes] = useState<StockTransactionType[]>([]),
    [employeeLevels, setEmployeeLevels] = useState<EmployeeLevel[]>([])
  const load = useCallback(async () => {
    setLoading(true)
    try {
      const p = new URLSearchParams({
        page: String(pagination.pageIndex + 1),
        per_page: String(pagination.pageSize),
        search,
      })
      const s = sorting[0]
      if (s) {
        p.set("sort", s.id)
        p.set("direction", s.desc ? "desc" : "asc")
      }
      const r = await listMasterData<Row>("inventory-transfer-types", p)
      setRows(r.data)
      setTotal(r.total)
      setPageCount(r.last_page)
    } catch (c) {
      toast.add({
        title: "Could not load inventory transfer types",
        description: c instanceof Error ? c.message : "Please try again.",
        type: "error",
      })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, search, sorting])
  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0)
    return () => window.clearTimeout(t)
  }, [load])
  useEffect(() => {
    const t = window.setTimeout(() => {
      void Promise.all([
        listMasterData<StockTransactionType>("inventory-transaction-types", new URLSearchParams({ per_page: "100" })),
        listMasterData<EmployeeLevel>("employee-levels", new URLSearchParams({ per_page: "100" })),
      ])
        .then(([tr, el]) => {
          setStockTransactionTypes(tr.data)
          setEmployeeLevels(el.data)
        })
        .catch(() => {})
    }, 0)
    return () => window.clearTimeout(t)
  }, [])
  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : { itt_trans_antar_br: "N" })
    setDrawerOpen(true)
  }, [])
  const removeRecord = useCallback(
    async (record: Row) => {
      if (!(await confirmDelete("Delete this transfer type?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("inventory-transfer-types", record.id)
        toast.add({ title: "Transfer type deleted", type: "success" })
        await load()
      } catch (c) {
        toast.add({
          title: "Could not delete transfer type",
          description: c instanceof Error ? c.message : "Please try again.",
          type: "error",
        })
      }
    },
    [load],
  )
  const columnHelper = useMemo(() => createColumnHelper<Row>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor("itt_transfer_txn_type_code", {
        header: "Transfer Code",
        cell: (i) => <span className="font-medium">{i.getValue()}</span>,
      }),
      columnHelper.accessor("itt_transfer_txn_type_description", { header: "Description" }),
      columnHelper.accessor("itt_appr_emp_type", { header: "Employee Level" }),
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
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) await updateMasterData("inventory-transfer-types", editing.id, values)
      else await createMasterData("inventory-transfer-types", values)
      toast.add({ title: editing ? "Transfer type updated" : "Transfer type created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (c) {
      toast.add({
        title: "Could not save transfer type",
        description: c instanceof Error ? c.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }
  async function exportRows() {
    const r = await exportMasterData<Record<string, unknown>>("inventory-transfer-types")
    await downloadExcel(r.data, excelColumns, "inventory-transfer-types.xlsx")
  }
  function setField(name: string, value: unknown) {
    setValues((c) => ({ ...c, [name]: value }))
  }
  const typeSelect = (field: string, label: string, required = false) => (
    <Field>
      <FieldLabel>
        {label}
        {required ? " *" : ""}
      </FieldLabel>
      <Select value={String(values[field] ?? "")} onValueChange={(v) => setField(field, v)}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder={`Select ${label.toLowerCase()}`} />
        </SelectTrigger>
        <SelectContent>
          {stockTransactionTypes.map((t) => (
            <SelectItem key={t.tt_txn_type_code} value={t.tt_txn_type_code}>
              {t.tt_txn_type_code}
              {t.tt_txn_type_description ? ` - ${t.tt_txn_type_description}` : ""}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
  const flag = (field: string, label: string) => (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <Select value={String(values[field] ?? "")} onValueChange={(v) => setField(field, v)}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select Y or N" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="Y">Yes</SelectItem>
          <SelectItem value="N">No</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  )
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / INVENTORY MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Inventory Transfer Type</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => void downloadExcelTemplate(excelColumns, "inventory-transfer-types.xlsx")}
          >
            <FileDownIcon />
            Template
          </Button>
          <ImportExcelDialog endpoint="inventory-transfer-types" title="Inventory Transfer Types" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon />
            Add type
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground size-4" />
          <Input
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setPagination((c) => ({ ...c, pageIndex: 0 }))
                setSearch(searchDraft)
              }
            }}
            placeholder="Search transfer types..."
            className="pl-9"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setPagination((c) => ({ ...c, pageIndex: 0 }))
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
            <DrawerTitle>{editing ? "Edit Transfer Type" : "Create Transfer Type"}</DrawerTitle>
            <DrawerDescription>Enter transfer type settings and related types.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="itt_transfer_txn_type_code">Transfer Code *</FieldLabel>
                  <Input
                    id="itt_transfer_txn_type_code"
                    value={String(values.itt_transfer_txn_type_code ?? "")}
                    onChange={(e) => setField("itt_transfer_txn_type_code", e.target.value)}
                    maxLength={5}
                    required
                  />
                  <FieldDescription>Maximum 5 characters.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="itt_transfer_txn_type_description">Description</FieldLabel>
                  <Input
                    id="itt_transfer_txn_type_description"
                    value={String(values.itt_transfer_txn_type_description ?? "")}
                    onChange={(e) => setField("itt_transfer_txn_type_description", e.target.value)}
                    maxLength={100}
                  />
                </Field>
                {flag("itt_approval_flag", "Approval Flag")}
                {flag("itt_ontime_issued", "On-time Issued")}
                {typeSelect("itt_txn_type_out_from_org_wh", "Out From Origin", true)}
                {typeSelect("itt_txn_type_pod_from_dest_wh", "POD Destination", true)}
                {typeSelect("itt_txn_type_in_to_dest_wh", "In To Destination", true)}
                {typeSelect("itt_txn_type_cancel", "Cancel Type")}
                {typeSelect("itt_txn_type_cancel_pod", "Cancel POD Type")}
                <Field>
                  <FieldLabel>Approval Employee Level</FieldLabel>
                  <Select
                    value={String(values.itt_appr_emp_type ?? "")}
                    onValueChange={(v) => setField("itt_appr_emp_type", v)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select employee level" />
                    </SelectTrigger>
                    <SelectContent>
                      {employeeLevels.map((l) => (
                        <SelectItem key={l.et_emp_type} value={l.et_emp_type}>
                          {l.et_emp_type}
                          {l.et_emp_desc ? ` - ${l.et_emp_desc}` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                {flag("itt_trans_antar_br", "Transfer Antar Branch")}
                {flag("itt_ship_flag", "Ship Flag")}
                {flag("itt_pod_flag", "POD Flag")}
                {flag("itt_appr_email_br_from_flag", "Email Branch From")}
                {flag("itt_appr_email_br_to_flag", "Email Branch To")}
                {flag("itt_minimum_trans_flag", "Minimum Transfer Flag")}
                <Field>
                  <FieldLabel htmlFor="itt_wh_from">Warehouse From</FieldLabel>
                  <Input
                    id="itt_wh_from"
                    value={String(values.itt_wh_from ?? "")}
                    onChange={(e) => setField("itt_wh_from", e.target.value)}
                    maxLength={7}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="itt_wh_to">Warehouse To</FieldLabel>
                  <Input
                    id="itt_wh_to"
                    value={String(values.itt_wh_to ?? "")}
                    onChange={(e) => setField("itt_wh_to", e.target.value)}
                    maxLength={7}
                  />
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
