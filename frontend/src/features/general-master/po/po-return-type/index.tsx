import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { createColumnHelper, type PaginationState, type SortingState } from "@tanstack/react-table"
import { DownloadIcon, EllipsisIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react"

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
import { OptionCombobox } from "@/components/ui/option-combobox"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"
import { confirmDelete } from "@/lib/confirm-delete"
import { downloadExcel, type ExcelColumn } from "@/lib/excel"
import {
  createMasterData,
  deleteMasterData,
  exportMasterData,
  listMasterData,
  updateMasterData,
} from "@/lib/master-data"

type Row = {
  id: string
  po_prt_po_type_code: string
  po_prt_description: string | null
  po_prt_allow_account_payable_interface: "Y" | "N" | null
  po_prt_allow_edit_disc: "Y" | "N" | null
  po_prt_cancel_code: string | null
  po_prt_wh_loc_code: string | null
  po_prt_ap_invoice_type: string | null
  po_prt_backdate_inmonth: number | null
}

type RelationOption = { value: string; label: string }

const excelColumns: ExcelColumn[] = [
  { key: "po_prt_po_type_code", header: "po_prt_po_type_code" },
  { key: "po_prt_description", header: "po_prt_description" },
  { key: "po_prt_allow_account_payable_interface", header: "po_prt_allow_account_payable_interface" },
  { key: "po_prt_allow_edit_disc", header: "po_prt_allow_edit_disc" },
  { key: "po_prt_cancel_code", header: "po_prt_cancel_code" },
  { key: "po_prt_wh_loc_code", header: "po_prt_wh_loc_code" },
  { key: "po_prt_ap_invoice_type", header: "po_prt_ap_invoice_type" },
  { key: "po_prt_backdate_inmonth", header: "po_prt_backdate_inmonth" },
]

export function POReturnTypePage() {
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
  const [cancelOptions, setCancelOptions] = useState<RelationOption[]>([])
  const [warehouseOptions, setWarehouseOptions] = useState<RelationOption[]>([])
  const [apInvoiceOptions, setAPInvoiceOptions] = useState<RelationOption[]>([])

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
      const result = await listMasterData<Row>("po-return-types", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load PO return types",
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
      void Promise.all([
        listMasterData<{ tt_txn_type_code: string; tt_txn_type_description: string | null }>(
          "inventory-transaction-types",
          new URLSearchParams({ per_page: "100" }),
        ),
        listMasterData<{ wh_loc_id1: string; wh_loc_id2: string; wh_loc_name: string | null }>(
          "warehouse-masters",
          new URLSearchParams({ per_page: "100" }),
        ),
        listMasterData<{ ait_invoice_type: string; ait_description: string | null }>(
          "ap-invoice-types",
          new URLSearchParams({ per_page: "100" }),
        ),
      ])
        .then(([transactions, warehouses, invoices]) => {
          setCancelOptions(
            transactions.data.map((item) => ({
              value: item.tt_txn_type_code,
              label: item.tt_txn_type_description
                ? `${item.tt_txn_type_code} - ${item.tt_txn_type_description}`
                : item.tt_txn_type_code,
            })),
          )
          setWarehouseOptions(
            warehouses.data.map((item) => ({
              value: item.wh_loc_id1,
              label: item.wh_loc_name
                ? `${item.wh_loc_id1}-${item.wh_loc_id2} - ${item.wh_loc_name}`
                : `${item.wh_loc_id1}-${item.wh_loc_id2}`,
            })),
          )
          setAPInvoiceOptions(
            invoices.data.map((item) => ({
              value: item.ait_invoice_type,
              label: item.ait_description
                ? `${item.ait_invoice_type} - ${item.ait_description}`
                : item.ait_invoice_type,
            })),
          )
        })
        .catch(() => toast.add({ title: "Could not load PO return references", type: "error" }))
    }, 0)
    return () => window.clearTimeout(timeout)
  }, [])

  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(
      record
        ? { ...record }
        : {
            po_prt_allow_account_payable_interface: "N",
            po_prt_allow_edit_disc: "Y",
            po_prt_backdate_inmonth: 0,
          },
    )
    setDrawerOpen(true)
  }, [])

  const removeRecord = useCallback(
    async (record: Row) => {
      if (!(await confirmDelete("Delete PO return type?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("po-return-types", record.id)
        toast.add({ title: "PO return type deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete PO return type",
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
      columnHelper.accessor("po_prt_po_type_code", {
        header: "Code",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("po_prt_description", { header: "Description" }),
      columnHelper.accessor("po_prt_cancel_code", { header: "Cancel Type" }),
      columnHelper.accessor("po_prt_allow_edit_disc", { header: "Edit Discount" }),
      columnHelper.accessor("po_prt_allow_account_payable_interface", { header: "AP Interface" }),
      columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
              <EllipsisIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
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
      if (editing) await updateMasterData("po-return-types", editing.id, values)
      else await createMasterData("po-return-types", values)
      toast.add({ title: editing ? "PO return type updated" : "PO return type created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save PO return type",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  function setField(name: string, value: unknown) {
    setValues((current) => ({ ...current, [name]: value }))
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / PO MASTER</p>
          <h1 className="text-2xl font-semibold">PO Return Order Type</h1>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={async () => {
              const result = await exportMasterData<Record<string, unknown>>("po-return-types")
              await downloadExcel(result.data, excelColumns, "po-return-types.xlsx")
            }}
          >
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon />
            Add type
          </Button>
        </div>
      </div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                setPagination((current) => ({ ...current, pageIndex: 0 }))
                setSearch(searchDraft)
              }
            }}
            placeholder="Search PO return types..."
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
        <DrawerContent className="!w-full sm:!w-[70vw] h-full">
          <DrawerHeader className="border-b">
            <DrawerTitle>{editing ? "Edit PO Return Order Type" : "Create PO Return Order Type"}</DrawerTitle>
            <DrawerDescription>Legacy PO return order fields.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto p-5">
              <FieldGroup className="grid gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel>Code Type *</FieldLabel>
                  <Input
                    value={String(values.po_prt_po_type_code ?? "")}
                    onChange={(event) => setField("po_prt_po_type_code", event.target.value)}
                    maxLength={5}
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel>Description</FieldLabel>
                  <Input
                    value={String(values.po_prt_description ?? "")}
                    onChange={(event) => setField("po_prt_description", event.target.value)}
                    maxLength={100}
                  />
                </Field>
                <Field>
                  <FieldLabel>Allow Interface to AP</FieldLabel>
                  <div className="flex h-9 items-center">
                    <Switch
                      checked={String(values.po_prt_allow_account_payable_interface ?? "N") === "Y"}
                      onCheckedChange={(checked) =>
                        setField("po_prt_allow_account_payable_interface", checked ? "Y" : "N")
                      }
                    />
                  </div>
                </Field>
                <Field>
                  <FieldLabel>Allow Edit Discount</FieldLabel>
                  <div className="flex h-9 items-center">
                    <Switch
                      checked={String(values.po_prt_allow_edit_disc ?? "Y") === "Y"}
                      onCheckedChange={(checked) => setField("po_prt_allow_edit_disc", checked ? "Y" : "N")}
                    />
                  </div>
                </Field>
                <Field>
                  <FieldLabel>Code Type Cancel</FieldLabel>
                  <OptionCombobox
                    value={String(values.po_prt_cancel_code ?? "")}
                    options={cancelOptions}
                    placeholder="Select cancel type"
                    onChange={(value) => setField("po_prt_cancel_code", value)}
                  />
                </Field>
                <Field>
                  <FieldLabel>WH Location Return Type</FieldLabel>
                  <OptionCombobox
                    value={String(values.po_prt_wh_loc_code ?? "")}
                    options={warehouseOptions}
                    placeholder="Select warehouse location"
                    onChange={(value) => setField("po_prt_wh_loc_code", value)}
                  />
                </Field>
                <Field>
                  <FieldLabel>AP Invoice Type</FieldLabel>
                  <OptionCombobox
                    value={String(values.po_prt_ap_invoice_type ?? "")}
                    options={apInvoiceOptions}
                    placeholder="Select AP invoice type"
                    onChange={(value) => setField("po_prt_ap_invoice_type", value)}
                  />
                </Field>
                <Field>
                  <FieldLabel>Allow Back Date in Month</FieldLabel>
                  <Input
                    type="number"
                    min={0}
                    value={String(values.po_prt_backdate_inmonth ?? 0)}
                    onChange={(event) =>
                      setField("po_prt_backdate_inmonth", event.target.value === "" ? 0 : Number(event.target.value))
                    }
                  />
                  <FieldDescription>Number of months allowed for back date.</FieldDescription>
                </Field>
              </FieldGroup>
            </div>
            <DrawerFooter className="flex-row">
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
