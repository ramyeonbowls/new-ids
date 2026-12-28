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
import { OptionCombobox } from "@/components/ui/option-combobox"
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
  po_pt_po_type_code: string
  po_pt_description: string | null
  po_pt_type_by_order: "Y" | "N" | null
  po_pt_allow_account_payable_interface: "Y" | "N" | null
  po_pt_ap_invoice_type: string | null
  po_pt_inv_txn_code: string | null
  po_pt_cancel_inv_txn_code: string | null
  po_pt_allow_edit_disc: "Y" | "N" | null
}

type Option = {
  value: string
  label: string
}

type APInvoiceType = {
  ait_invoice_type: string
  ait_description: string | null
}

type InventoryTransactionType = {
  tt_txn_type_code: string
  tt_txn_type_description: string | null
}

const excelColumns: ExcelColumn[] = [
  { key: "po_pt_po_type_code", header: "po_pt_po_type_code" },
  { key: "po_pt_description", header: "po_pt_description" },
  { key: "po_pt_type_by_order", header: "po_pt_type_by_order" },
  { key: "po_pt_allow_account_payable_interface", header: "po_pt_allow_account_payable_interface" },
  { key: "po_pt_ap_invoice_type", header: "po_pt_ap_invoice_type" },
  { key: "po_pt_inv_txn_code", header: "po_pt_inv_txn_code" },
  { key: "po_pt_cancel_inv_txn_code", header: "po_pt_cancel_inv_txn_code" },
  { key: "po_pt_allow_edit_disc", header: "po_pt_allow_edit_disc" },
]

export function PurchaseOrderTypePage() {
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
  const [apInvoiceTypes, setAPInvoiceTypes] = useState<Option[]>([])
  const [inventoryTransactions, setInventoryTransactions] = useState<Option[]>([])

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
      const result = await listMasterData<Row>("po-purchase-order-types", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load purchase order types",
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
        listMasterData<APInvoiceType>("ap-invoice-types", new URLSearchParams({ per_page: "100" })),
        listMasterData<InventoryTransactionType>(
          "inventory-transaction-types",
          new URLSearchParams({ per_page: "100" }),
        ),
      ])
        .then(([invoiceResult, transactionResult]) => {
          setAPInvoiceTypes(
            invoiceResult.data.map((item) => ({
              value: item.ait_invoice_type,
              label: item.ait_description
                ? `${item.ait_invoice_type} - ${item.ait_description}`
                : item.ait_invoice_type,
            })),
          )
          setInventoryTransactions(
            transactionResult.data.map((item) => ({
              value: item.tt_txn_type_code,
              label: item.tt_txn_type_description
                ? `${item.tt_txn_type_code} - ${item.tt_txn_type_description}`
                : item.tt_txn_type_code,
            })),
          )
        })
        .catch(() => {
          setAPInvoiceTypes([])
          setInventoryTransactions([])
          toast.add({ title: "Could not load purchase order references", type: "error" })
        })
    }, 0)
    return () => window.clearTimeout(timeout)
  }, [])

  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(
      record
        ? { ...record }
        : {
            po_pt_type_by_order: "Y",
            po_pt_allow_account_payable_interface: "N",
            po_pt_allow_edit_disc: "Y",
          },
    )
    setDrawerOpen(true)
  }, [])

  const removeRecord = useCallback(
    async (record: Row) => {
      if (
        !(await confirmDelete(
          "Delete purchase order type?",
          `${record.po_pt_po_type_code} will be permanently deleted. This action cannot be undone.`,
        ))
      )
        return

      try {
        await deleteMasterData("po-purchase-order-types", record.id)
        toast.add({ title: "Purchase order type deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete purchase order type",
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
      columnHelper.accessor("po_pt_po_type_code", {
        header: "PO Type Code",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("po_pt_description", { header: "Description" }),
      columnHelper.accessor("po_pt_type_by_order", { header: "Type by Order" }),
      columnHelper.accessor("po_pt_allow_account_payable_interface", { header: "AP Interface" }),
      columnHelper.accessor("po_pt_ap_invoice_type", { header: "AP Invoice Type" }),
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

  function setField(name: string, value: unknown) {
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      if (editing) await updateMasterData("po-purchase-order-types", editing.id, values)
      else await createMasterData("po-purchase-order-types", values)
      toast.add({ title: editing ? "Purchase order type updated" : "Purchase order type created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save purchase order type",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("po-purchase-order-types")
      await downloadExcel(result.data, excelColumns, "po-purchase-order-types.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export purchase order types",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / PO MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Purchase Order Type</h1>
          <p className="text-sm text-muted-foreground">
            Configure purchase order classification and transaction interfaces.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => void downloadExcelTemplate(excelColumns, "po-purchase-order-types.xlsx")}
          >
            <FileDownIcon />
            Template
          </Button>
          <ImportExcelDialog endpoint="po-purchase-order-types" title="Purchase Order Types" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon />
            Add purchase order type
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
            placeholder="Search purchase order types..."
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
            <DrawerTitle>{editing ? "Edit Purchase Order Type" : "Create Purchase Order Type"}</DrawerTitle>
            <DrawerDescription>Configure purchase order type and accounting transactions.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="po_pt_po_type_code">PO Type Code *</FieldLabel>
                  <Input
                    id="po_pt_po_type_code"
                    value={String(values.po_pt_po_type_code ?? "")}
                    onChange={(event) => setField("po_pt_po_type_code", event.target.value)}
                    maxLength={5}
                    required
                  />
                  <FieldDescription>Unique code. Maximum 5 characters.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="po_pt_description">Description</FieldLabel>
                  <Input
                    id="po_pt_description"
                    value={String(values.po_pt_description ?? "")}
                    onChange={(event) => setField("po_pt_description", event.target.value)}
                    maxLength={30}
                  />
                  <FieldDescription>Maximum 30 characters.</FieldDescription>
                </Field>

                <YnSwitch
                  label="Type by Order"
                  value={values.po_pt_type_by_order}
                  onChange={(value) => setField("po_pt_type_by_order", value)}
                />
                <YnSwitch
                  label="AP Interface"
                  value={values.po_pt_allow_account_payable_interface}
                  onChange={(value) => setField("po_pt_allow_account_payable_interface", value)}
                />

                <Field>
                  <FieldLabel>AP Invoice Type</FieldLabel>
                  <OptionCombobox
                    value={String(values.po_pt_ap_invoice_type ?? "")}
                    options={apInvoiceTypes}
                    placeholder="Select AP invoice type"
                    onChange={(value) => setField("po_pt_ap_invoice_type", value)}
                  />
                  <FieldDescription>Inventory and purchase invoice interface reference.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel>Inventory Transaction</FieldLabel>
                  <OptionCombobox
                    value={String(values.po_pt_inv_txn_code ?? "")}
                    options={inventoryTransactions}
                    placeholder="Select inventory transaction"
                    onChange={(value) => setField("po_pt_inv_txn_code", value)}
                  />
                  <FieldDescription>Inventory transaction used by this PO type.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel>Cancel Inventory Transaction</FieldLabel>
                  <OptionCombobox
                    value={String(values.po_pt_cancel_inv_txn_code ?? "")}
                    options={inventoryTransactions}
                    placeholder="Select cancel transaction"
                    onChange={(value) => setField("po_pt_cancel_inv_txn_code", value)}
                  />
                  <FieldDescription>Inventory transaction used when canceling.</FieldDescription>
                </Field>

                <YnSwitch
                  label="Allow Edit Discount"
                  value={values.po_pt_allow_edit_disc}
                  onChange={(value) => setField("po_pt_allow_edit_disc", value)}
                />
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
