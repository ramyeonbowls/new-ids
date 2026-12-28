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
import { DcSwitch } from "@/components/ui/dc-switch"
import { OptionCombobox } from "@/components/ui/option-combobox"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
  ot_order_type: string
  ot_desc: string | null
  ot_transaction_type: string | null
  ot_default_price_list: string | null
  ot_invoice_type: string | null
  ot_rn_fnfp: string | null
  ot_req_delivery_day: number | null
}

type Relation = { value: string; label: string }

type CustomerFlag = {
  appr: "Y" | "N"
  ship: "Y" | "N"
  pod: "Y" | "N"
  invoice: "Y" | "N"
}

type CustomerConfiguration = {
  otc_cust_type: string
  otc_flag_appr: "Y" | "N" | null
  otc_flag_ship: "Y" | "N" | null
  otc_flag_pod: "Y" | "N" | null
  otc_flag_invoice: "Y" | "N" | null
}

const excelColumns: ExcelColumn[] = [
  { key: "ot_order_type", header: "ot_order_type" },
  { key: "ot_desc", header: "ot_desc" },
  { key: "ot_transaction_type", header: "ot_transaction_type" },
  { key: "ot_default_price_list", header: "ot_default_price_list" },
  { key: "ot_invoice_type", header: "ot_invoice_type" },
  { key: "ot_rn_fnfp", header: "ot_rn_fnfp" },
  { key: "ot_req_delivery_day", header: "ot_req_delivery_day" },
]

function RelationSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: unknown
  options: Relation[]
  onChange: (value: string) => void
}) {
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <OptionCombobox
        value={String(value ?? "")}
        options={options}
        placeholder={`Select ${label.toLowerCase()}`}
        onChange={onChange}
      />
    </Field>
  )
}

export function SalesOrderTypePage() {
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
  const [customerMode, setCustomerMode] = useState<"CUSTOMER" | "CUSTOMER_LEVEL">("CUSTOMER")
  const [selectedCustomerTypes, setSelectedCustomerTypes] = useState<string[]>([])
  const [customerFlags, setCustomerFlags] = useState<Record<string, CustomerFlag>>({})
  const [saving, setSaving] = useState(false)

  const [priceOptions, setPriceOptions] = useState<Relation[]>([])
  const [counterOptions, setCounterOptions] = useState<Relation[]>([])
  const [operationOptions, setOperationOptions] = useState<Relation[]>([])
  const [transactionOptions, setTransactionOptions] = useState<Relation[]>([])
  const [invoiceOptions, setInvoiceOptions] = useState<Relation[]>([])
  const [customerOptions, setCustomerOptions] = useState<Relation[]>([])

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
      const result = await listMasterData<Row>("so-order-types", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load sales order types",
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
        listMasterData<{ ipc_code: string; ipc_desc: string | null }>(
          "price-types",
          new URLSearchParams({ per_page: "100" }),
        ),
        listMasterData<{ cct_cust_counter_type: string; cct_cust_counter_type_desc: string | null }>(
          "customer-counter-types",
          new URLSearchParams({ per_page: "100" }),
        ),
        listMasterData<{ sopt_code: string; sopt_desc: string | null }>(
          "salesman-operation-types",
          new URLSearchParams({ per_page: "100" }),
        ),
        listMasterData<{ tt_txn_type_code: string; tt_txn_type_description: string | null }>(
          "inventory-transaction-types",
          new URLSearchParams({ per_page: "100" }),
        ),
        listMasterData<{ sit_invoice_type: string; sit_invoice_type_description: string | null }>(
          "so-invoice-types",
          new URLSearchParams({ per_page: "100" }),
        ),
        listMasterData<{ ct_cust_type: string; ct_cust_desc: string | null }>(
          "customer-types",
          new URLSearchParams({ per_page: "100" }),
        ),
      ])
        .then(([prices, counters, operations, transactions, invoices, customers]) => {
          setPriceOptions(
            prices.data.map((item) => ({
              value: item.ipc_code,
              label: item.ipc_desc ? `${item.ipc_code} - ${item.ipc_desc}` : item.ipc_code,
            })),
          )
          setCounterOptions(
            counters.data.map((item) => ({
              value: item.cct_cust_counter_type,
              label: item.cct_cust_counter_type_desc
                ? `${item.cct_cust_counter_type} - ${item.cct_cust_counter_type_desc}`
                : item.cct_cust_counter_type,
            })),
          )
          setOperationOptions(
            operations.data.map((item) => ({
              value: item.sopt_code,
              label: item.sopt_desc ? `${item.sopt_code} - ${item.sopt_desc}` : item.sopt_code,
            })),
          )
          setTransactionOptions(
            transactions.data.map((item) => ({
              value: item.tt_txn_type_code,
              label: item.tt_txn_type_description
                ? `${item.tt_txn_type_code} - ${item.tt_txn_type_description}`
                : item.tt_txn_type_code,
            })),
          )
          setInvoiceOptions(
            invoices.data.map((item) => ({
              value: item.sit_invoice_type,
              label: item.sit_invoice_type_description
                ? `${item.sit_invoice_type} - ${item.sit_invoice_type_description}`
                : item.sit_invoice_type,
            })),
          )
          setCustomerOptions(
            customers.data.map((item) => ({
              value: item.ct_cust_type,
              label: item.ct_cust_desc ? `${item.ct_cust_type} - ${item.ct_cust_desc}` : item.ct_cust_type,
            })),
          )
        })
        .catch(() => {
          toast.add({ title: "Could not load sales order type references", type: "error" })
        })
    }, 0)
    return () => window.clearTimeout(timeout)
  }, [])

  const openDrawer = useCallback(async (record: Row | null = null) => {
    setEditing(record)
    setValues(
      record
        ? { ...record }
        : {
            ot_partial_shipment_allowed: "Y",
            ot_with_inv_ref: "N",
            ot_ship_cancel_flag: "N",
            ot_pod_cancel_flag: "N",
            ot_inv_cancel_flag: "N",
            ot_rn_fnfp: "N",
          },
    )
    setCustomerMode("CUSTOMER")
    setSelectedCustomerTypes([])
    setCustomerFlags({})
    setDrawerOpen(true)

    if (record) {
      try {
        const token = sessionStorage.getItem("ids.auth.token")
        const response = await fetch(`/api/so-order-types/${record.id}/customer-types`, {
          headers: { Accept: "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        })
        if (response.ok) {
          const result = (await response.json()) as {
            data: CustomerConfiguration[]
            mode: "CUSTOMER" | "CUSTOMER_LEVEL"
          }
          setCustomerMode(result.mode)
          setSelectedCustomerTypes(result.data.map((item) => item.otc_cust_type))
          setCustomerFlags(
            Object.fromEntries(
              result.data.map((item) => [
                item.otc_cust_type,
                {
                  appr: item.otc_flag_appr ?? "N",
                  ship: item.otc_flag_ship ?? "N",
                  pod: item.otc_flag_pod ?? "N",
                  invoice: item.otc_flag_invoice ?? "N",
                },
              ]),
            ),
          )
        }
      } catch {
        setCustomerMode("CUSTOMER")
        setSelectedCustomerTypes([])
      }
    }
  }, [])

  const removeRecord = useCallback(
    async (record: Row) => {
      if (
        !(await confirmDelete(
          "Delete sales order type?",
          `${record.ot_order_type} will be permanently deleted. This action cannot be undone.`,
        ))
      )
        return
      try {
        await deleteMasterData("so-order-types", record.id)
        toast.add({ title: "Sales order type deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete sales order type",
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
      columnHelper.accessor("ot_order_type", {
        header: "Order Type",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("ot_desc", { header: "Description" }),
      columnHelper.accessor("ot_transaction_type", { header: "Transaction" }),
      columnHelper.accessor("ot_default_price_list", { header: "Price List" }),
      columnHelper.accessor("ot_invoice_type", { header: "Invoice Type" }),
      columnHelper.accessor("ot_rn_fnfp", { header: "RN/FNFP" }),
      columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Row actions" />}>
              <EllipsisIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => void openDrawer(row.original)}>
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

  function addCustomerTypeRow() {
    setSelectedCustomerTypes((current) => [...current, ""])
  }

  function changeCustomerTypeRow(index: number, code: string) {
    setSelectedCustomerTypes((current) => {
      const next = [...current]
      const previousCode = next[index]
      next[index] = code
      if (previousCode && previousCode !== code) {
        setCustomerFlags((currentFlags) => {
          const nextFlags = { ...currentFlags }
          delete nextFlags[previousCode]
          return nextFlags
        })
      }
      if (code) {
        setCustomerFlags((currentFlags) =>
          currentFlags[code]
            ? currentFlags
            : {
                ...currentFlags,
                [code]: { appr: "N", ship: "N", pod: "N", invoice: "N" },
              },
        )
      }
      return next
    })
  }

  function removeCustomerTypeRow(index: number) {
    setSelectedCustomerTypes((current) => {
      const removedCode = current[index]
      if (removedCode) {
        setCustomerFlags((currentFlags) => {
          const nextFlags = { ...currentFlags }
          delete nextFlags[removedCode]
          return nextFlags
        })
      }
      return current.filter((_, rowIndex) => rowIndex !== index)
    })
  }

  function setCustomerFlag(code: string, field: keyof CustomerFlag, checked: boolean) {
    setCustomerFlags((current) => ({
      ...current,
      [code]: {
        appr: current[code]?.appr ?? "N",
        ship: current[code]?.ship ?? "N",
        pod: current[code]?.pod ?? "N",
        invoice: current[code]?.invoice ?? "N",
        [field]: checked ? "Y" : "N",
      },
    }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (customerMode === "CUSTOMER_LEVEL") {
      if (selectedCustomerTypes.some((code) => !code)) {
        toast.add({
          title: "Select all customer types",
          description: "Every customer type row must select a value.",
          type: "validation",
        })
        return
      }
      if (new Set(selectedCustomerTypes).size !== selectedCustomerTypes.length) {
        toast.add({
          title: "Duplicate customer type",
          description: "Each customer type can only be selected once.",
          type: "validation",
        })
        return
      }
    }
    setSaving(true)
    try {
      const payload = {
        ...values,
        ot_req_delivery_day: values.ot_rn_fnfp === "Y" ? values.ot_req_delivery_day : null,
        customer_mode: customerMode,
        customer_types:
          customerMode === "CUSTOMER_LEVEL" ? [...new Set(selectedCustomerTypes.filter((code) => code))] : [],
        customer_flags: customerMode === "CUSTOMER_LEVEL" ? customerFlags : {},
      }
      if (editing) await updateMasterData("so-order-types", editing.id, payload)
      else await createMasterData("so-order-types", payload)
      toast.add({ title: editing ? "Sales order type updated" : "Sales order type created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save sales order type",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("so-order-types")
      await downloadExcel(result.data, excelColumns, "so-order-types.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export sales order types",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SO MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Sales Order Type</h1>
          <p className="text-sm text-muted-foreground">
            Configure sales order behavior, references, and customer-level rules.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "so-order-types.xlsx")}>
            <FileDownIcon />
            Template
          </Button>
          <ImportExcelDialog endpoint="so-order-types" title="Sales Order Types" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => void openDrawer()}>
            <PlusIcon />
            Add sales order type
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
            placeholder="Search sales order types..."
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
            <DrawerTitle>{editing ? "Edit Sales Order Type" : "Create Sales Order Type"}</DrawerTitle>
            <DrawerDescription>Configure order behavior and its master references.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <div className="flex flex-col gap-6">
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Identity and transaction</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="ot_order_type">Order Type *</FieldLabel>
                      <Input
                        id="ot_order_type"
                        value={String(values.ot_order_type ?? "")}
                        onChange={(event) => setField("ot_order_type", event.target.value)}
                        maxLength={5}
                        required
                      />
                      <FieldDescription>Unique order type code.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="ot_desc">Description</FieldLabel>
                      <Input
                        id="ot_desc"
                        value={String(values.ot_desc ?? "")}
                        onChange={(event) => setField("ot_desc", event.target.value)}
                        maxLength={15}
                      />
                    </Field>
                    <DcSwitch
                      label="Transaction Type"
                      value={values.ot_transaction_type}
                      onChange={(value) => setField("ot_transaction_type", value)}
                    />
                    <RelationSelect
                      label="Default Price List"
                      value={values.ot_default_price_list}
                      options={priceOptions}
                      onChange={(value) => setField("ot_default_price_list", value)}
                    />
                  </FieldGroup>
                </section>

                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Editing and processing flags</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <YnSwitch
                      label="Edit Price Allowed"
                      value={values.ot_edit_price_allowed}
                      onChange={(value) => setField("ot_edit_price_allowed", value)}
                    />
                    <YnSwitch
                      label="Edit Date Allowed"
                      value={values.ot_edit_date_allowed}
                      onChange={(value) => setField("ot_edit_date_allowed", value)}
                    />
                    <YnSwitch
                      label="Order Allowed"
                      value={values.ot_order_allowed}
                      onChange={(value) => setField("ot_order_allowed", value)}
                    />
                    <YnSwitch
                      label="Sales Flag"
                      value={values.ot_sales_flaq}
                      onChange={(value) => setField("ot_sales_flaq", value)}
                    />
                    <YnSwitch
                      label="Edit After Release Allowed"
                      value={values.ot_edit_after_release_allowed}
                      onChange={(value) => setField("ot_edit_after_release_allowed", value)}
                    />
                    <YnSwitch
                      label="Process Request"
                      value={values.ot_process_req}
                      onChange={(value) => setField("ot_process_req", value)}
                    />
                    <YnSwitch
                      label="Summary Order"
                      value={values.ot_sumordr_flag}
                      onChange={(value) => setField("ot_sumordr_flag", value)}
                    />
                    <YnSwitch
                      label="Shipment"
                      value={values.ot_ship_flag}
                      onChange={(value) => setField("ot_ship_flag", value)}
                    />
                    <YnSwitch
                      label="POD"
                      value={values.ot_pod_flag}
                      onChange={(value) => setField("ot_pod_flag", value)}
                    />
                    <YnSwitch
                      label="Invoice"
                      value={values.ot_inv_flag}
                      onChange={(value) => setField("ot_inv_flag", value)}
                    />
                    <YnSwitch
                      label="Partial Shipment Allowed"
                      value={values.ot_partial_shipment_allowed}
                      onChange={(value) => setField("ot_partial_shipment_allowed", value)}
                    />
                    <YnSwitch
                      label="Approval"
                      value={values.ot_appr_flag}
                      onChange={(value) => setField("ot_appr_flag", value)}
                    />
                    <YnSwitch
                      label="With Invoice Reference"
                      value={values.ot_with_inv_ref}
                      onChange={(value) => setField("ot_with_inv_ref", value)}
                    />
                    <YnSwitch
                      label="Collect All Invoice"
                      value={values.ot_coll_all_inv}
                      onChange={(value) => setField("ot_coll_all_inv", value)}
                    />
                  </FieldGroup>
                </section>

                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Transaction references</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <RelationSelect
                      label="Non-Inventory Transaction"
                      value={values.ot_non_inventory_txn_type}
                      options={transactionOptions}
                      onChange={(value) => setField("ot_non_inventory_txn_type", value)}
                    />
                    <RelationSelect
                      label="Inventory Sales Transaction"
                      value={values.ot_inventory_txn_sls_type}
                      options={transactionOptions}
                      onChange={(value) => setField("ot_inventory_txn_sls_type", value)}
                    />
                    <RelationSelect
                      label="Inventory Sales Cancel"
                      value={values.ot_inventory_txn_sls_cancel_type}
                      options={transactionOptions}
                      onChange={(value) => setField("ot_inventory_txn_sls_cancel_type", value)}
                    />
                    <RelationSelect
                      label="Inventory POD Transaction"
                      value={values.ot_inventory_txn_pod_type}
                      options={transactionOptions}
                      onChange={(value) => setField("ot_inventory_txn_pod_type", value)}
                    />
                    <RelationSelect
                      label="Bonus Transaction"
                      value={values.ot_bonus_txn_type}
                      options={transactionOptions}
                      onChange={(value) => setField("ot_bonus_txn_type", value)}
                    />
                    <RelationSelect
                      label="Return Transaction"
                      value={values.ot_return_type}
                      options={transactionOptions}
                      onChange={(value) => setField("ot_return_type", value)}
                    />
                    <RelationSelect
                      label="Invoice Type"
                      value={values.ot_invoice_type}
                      options={invoiceOptions}
                      onChange={(value) => setField("ot_invoice_type", value)}
                    />
                    <RelationSelect
                      label="Primary Operation Type"
                      value={values.ot_type_opr_sld}
                      options={operationOptions}
                      onChange={(value) => setField("ot_type_opr_sld", value)}
                    />
                    <RelationSelect
                      label="Other Operation Type"
                      value={values.ot_oth_type_opr_sld}
                      options={operationOptions}
                      onChange={(value) => setField("ot_oth_type_opr_sld", value)}
                    />
                    <RelationSelect
                      label="Counter Customer"
                      value={values.ot_counter_cust}
                      options={counterOptions}
                      onChange={(value) => setField("ot_counter_cust", value)}
                    />
                  </FieldGroup>
                </section>

                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Customer applicability</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup>
                    <Field>
                      <FieldLabel>Applicability</FieldLabel>
                      <div className="flex h-9 items-center gap-3">
                        <Switch
                          checked={customerMode === "CUSTOMER_LEVEL"}
                          onCheckedChange={(checked) => {
                            setCustomerMode(checked ? "CUSTOMER_LEVEL" : "CUSTOMER")
                            if (!checked) setSelectedCustomerTypes([])
                          }}
                        />
                        <span className="text-sm text-muted-foreground">
                          {customerMode === "CUSTOMER_LEVEL" ? "Customer Level" : "Customer"}
                        </span>
                      </div>
                      <FieldDescription>
                        Customer applies directly; Customer Level stores selected customer types in order-type
                        configuration.
                      </FieldDescription>
                    </Field>
                    {customerMode === "CUSTOMER_LEVEL" ? (
                      <Field>
                        <div className="mb-3 flex items-center justify-between">
                          <div>
                            <FieldLabel>Customer Types</FieldLabel>
                            <FieldDescription>Add one or multiple customer types.</FieldDescription>
                          </div>
                          <Button type="button" size="sm" variant="outline" onClick={addCustomerTypeRow}>
                            <PlusIcon data-icon="inline-start" />
                            Add customer type
                          </Button>
                        </div>
                        <div className="overflow-auto rounded-md border">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead className="min-w-56">Customer Type</TableHead>
                                <TableHead className="text-center">Approval</TableHead>
                                <TableHead className="text-center">Shipment</TableHead>
                                <TableHead className="text-center">POD</TableHead>
                                <TableHead className="text-center">Invoice</TableHead>
                                <TableHead className="w-16"></TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {selectedCustomerTypes.length === 0 ? (
                                <TableRow>
                                  <TableCell colSpan={6} className="h-24 text-center">
                                    <div className="flex flex-col gap-1 text-muted-foreground">
                                      <span className="font-medium">No customer types added</span>
                                      <span className="text-xs">Use Add customer type to create a detail row.</span>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              ) : (
                                selectedCustomerTypes.map((code, index) => {
                                  const flags = customerFlags[code] ?? {
                                    appr: "N",
                                    ship: "N",
                                    pod: "N",
                                    invoice: "N",
                                  }
                                  return (
                                    <TableRow key={`${code || "blank"}-${index}`}>
                                      <TableCell>
                                        <OptionCombobox
                                          value={code}
                                          options={customerOptions.filter(
                                            (option) =>
                                              option.value === code || !selectedCustomerTypes.includes(option.value),
                                          )}
                                          placeholder="Select customer type"
                                          onChange={(value) => changeCustomerTypeRow(index, value)}
                                        />
                                      </TableCell>
                                      {(
                                        [
                                          ["appr", "Approval"],
                                          ["ship", "Shipment"],
                                          ["pod", "POD"],
                                          ["invoice", "Invoice"],
                                        ] as const
                                      ).map(([field, label]) => (
                                        <TableCell key={field} className="text-center">
                                          <Switch
                                            aria-label={`${label} customer type row ${index + 1}`}
                                            size="sm"
                                            disabled={!code}
                                            checked={flags[field] === "Y"}
                                            onCheckedChange={(checked) => setCustomerFlag(code, field, checked)}
                                          />
                                        </TableCell>
                                      ))}
                                      <TableCell>
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="icon-sm"
                                          aria-label="Remove customer type"
                                          onClick={() => removeCustomerTypeRow(index)}
                                        >
                                          <Trash2Icon data-icon="inline" />
                                        </Button>
                                      </TableCell>
                                    </TableRow>
                                  )
                                })
                              )}
                            </TableBody>
                          </Table>
                        </div>
                      </Field>
                    ) : null}
                  </FieldGroup>
                </section>

                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Delivery and cancellation</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <YnSwitch
                      label="RN/FNFP"
                      value={values.ot_rn_fnfp}
                      onChange={(value) => setField("ot_rn_fnfp", value)}
                    />
                    <Field>
                      <FieldLabel>POD Date Type</FieldLabel>
                      <OptionCombobox
                        value={String(values.ot_pod_date_type ?? "")}
                        options={[
                          { value: "0", label: "0 - Shipment Date" },
                          { value: "1", label: "1 - Current Date" },
                          { value: "2", label: "2 - Request Delivery Date" },
                        ]}
                        placeholder="Select POD date type"
                        onChange={(value) => setField("ot_pod_date_type", value)}
                      />
                    </Field>
                    {values.ot_rn_fnfp === "Y" ? (
                      <Field>
                        <FieldLabel htmlFor="ot_req_delivery_day">Required Delivery Day</FieldLabel>
                        <Input
                          id="ot_req_delivery_day"
                          type="number"
                          min={0}
                          value={String(values.ot_req_delivery_day ?? "")}
                          onChange={(event) => setField("ot_req_delivery_day", event.target.value)}
                        />
                        <FieldDescription>Shown only when RN/FNFP is Y.</FieldDescription>
                      </Field>
                    ) : null}
                    <YnSwitch
                      label="Shipment Cancel"
                      value={values.ot_ship_cancel_flag}
                      onChange={(value) => setField("ot_ship_cancel_flag", value)}
                    />
                    <YnSwitch
                      label="POD Cancel"
                      value={values.ot_pod_cancel_flag}
                      onChange={(value) => setField("ot_pod_cancel_flag", value)}
                    />
                    <YnSwitch
                      label="Invoice Cancel"
                      value={values.ot_inv_cancel_flag}
                      onChange={(value) => setField("ot_inv_cancel_flag", value)}
                    />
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
