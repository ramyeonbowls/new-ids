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
  sit_group_inv: string | null
  sit_invoice_type: string
  sit_invoice_type_description: string | null
  sit_line_type: string | null
  sit_interface_to_gl: string | null
  sit_interface_ar: string | null
}

type CostCenter = {
  msc_code: string
  msc_desc: string | null
}

type MasterCOA = {
  ad_major1: string
  ad_major2: string
  ad_minor: string
  ad_analisys: string
  ad_description: string | null
}

type AccountSectionConfig = {
  key: string
  title: string
  typeField: string
  accountPrefix: string
  costCenterField?: string
}

const accountSections: AccountSectionConfig[] = [
  { key: "ar", title: "Accounts Receivable", typeField: "sit_ar_account_type", accountPrefix: "sit_ar_account" },
  {
    key: "gross",
    title: "Gross Sales / Return",
    typeField: "sit_gross_sal_ret_type",
    accountPrefix: "sit_gross_sal_ret_acc",
    costCenterField: "sit_gross_sal_ret_cost_center",
  },
  {
    key: "disc-cash",
    title: "Cash Discount",
    typeField: "sit_disc_cash_type",
    accountPrefix: "sit_disc_cash_acc",
    costCenterField: "sit_disc_cash_cost_center",
  },
  {
    key: "disc-distributor",
    title: "Distributor Discount",
    typeField: "sit_disc_distributor_type",
    accountPrefix: "sit_disc_distributor_acc",
    costCenterField: "sit_disc_distributor_cost_center",
  },
  {
    key: "disc2",
    title: "Discount 2",
    typeField: "sit_disc2_type",
    accountPrefix: "sit_disc2_acc",
    costCenterField: "sit_disc2_cost_center",
  },
  {
    key: "promo",
    title: "Promotion Line",
    typeField: "sit_promo_line_type",
    accountPrefix: "sit_promo_line_acc",
    costCenterField: "sit_promo_line_cost_center",
  },
  { key: "ppn-tax", title: "PPN Tax", typeField: "sit_ppn_tax_type", accountPrefix: "sit_ppn_tax_acc" },
  {
    key: "cogs",
    title: "Cost of Goods Sold",
    typeField: "sit_cogs_type",
    accountPrefix: "sit_cogs_acc",
    costCenterField: "sit_cogs_cost_center",
  },
  {
    key: "intransit",
    title: "Inventory In-Transit",
    typeField: "sit_inv_intransit_type",
    accountPrefix: "sit_inv_intransit_acc",
  },
  {
    key: "credit-card",
    title: "Credit Card",
    typeField: "sit_credit_card_type",
    accountPrefix: "sit_credit_card_acc",
    costCenterField: "sit_credit_card_cost_center",
  },
  {
    key: "delivery",
    title: "Delivery Charge",
    typeField: "sit_delivery_charge_type",
    accountPrefix: "sit_delivery_charge_acc",
    costCenterField: "sit_delivery_charge_cost_center",
  },
  {
    key: "materai",
    title: "Materai Charge",
    typeField: "sit_materai_charge_type",
    accountPrefix: "sit_materai_charge_acc",
    costCenterField: "sit_materai_charge_cost_center",
  },
  {
    key: "others",
    title: "Other Charges",
    typeField: "sit_others_charge_type",
    accountPrefix: "sit_others_charge_acc",
    costCenterField: "sit_others_charge_cost_center",
  },
  {
    key: "udf",
    title: "User-Defined Account",
    typeField: "sit_udf_type",
    accountPrefix: "sit_udf_acc",
    costCenterField: "sit_udf_cost_center",
  },
]

const excelColumns: ExcelColumn[] = [
  { key: "sit_group_inv", header: "sit_group_inv" },
  { key: "sit_invoice_type", header: "sit_invoice_type" },
  { key: "sit_invoice_type_description", header: "sit_invoice_type_description" },
  { key: "sit_line_type", header: "sit_line_type" },
  { key: "sit_interface_to_gl", header: "sit_interface_to_gl" },
  { key: "sit_edit_header_allowed", header: "sit_edit_header_allowed" },
  { key: "sit_edit_detail_allowed", header: "sit_edit_detail_allowed" },
  { key: "sit_manual_entry_allowed", header: "sit_manual_entry_allowed" },
  { key: "sit_interface_ar", header: "sit_interface_ar" },
]

function CoaBundleSelect({
  value,
  accounts,
  onChange,
}: {
  value: unknown
  accounts: MasterCOA[]
  onChange: (account: MasterCOA) => void
}) {
  const options = accounts
    .map((account) => ({
      account,
      code: [account.ad_major1, account.ad_major2, account.ad_minor, account.ad_analisys].filter(Boolean).join("-"),
    }))
    .filter(({ code }) => code)

  return (
    <Field>
      <FieldLabel>Chart of Account</FieldLabel>
      <OptionCombobox
        value={String(value ?? "")}
        options={options.map(({ account, code }) => ({
          value: code,
          label: account.ad_description ? `${code} - ${account.ad_description}` : code,
        }))}
        placeholder="Select Chart of Account"
        onChange={(nextValue) => {
          const selected = options.find(({ code }) => code === nextValue)
          if (selected) onChange(selected.account)
        }}
      />
    </Field>
  )
}

export function InvoiceTypePage() {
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
  const [costCenters, setCostCenters] = useState<CostCenter[]>([])
  const [coaAccounts, setCoaAccounts] = useState<MasterCOA[]>([])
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
      const result = await listMasterData<Row>("so-invoice-types", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load invoice types",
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
        listMasterData<CostCenter>("gl-cost-centers", new URLSearchParams({ per_page: "100" })),
        listMasterData<MasterCOA>("gl-master-coa", new URLSearchParams({ per_page: "100" })),
      ])
        .then(([costCenterResult, coaResult]) => {
          setCostCenters(costCenterResult.data)
          setCoaAccounts(coaResult.data)
        })
        .catch(() => {
          setCostCenters([])
          setCoaAccounts([])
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
            sit_interface_to_gl: "N",
            sit_edit_header_allowed: "Y",
            sit_edit_detail_allowed: "Y",
            sit_manual_entry_allowed: "N",
            sit_interface_ar: "N",
          },
    )
    setDrawerOpen(true)
  }, [])

  const removeRecord = useCallback(
    async (record: Row) => {
      if (
        !(await confirmDelete(
          "Delete invoice type?",
          `${record.sit_invoice_type} will be permanently deleted. This action cannot be undone.`,
        ))
      )
        return
      try {
        await deleteMasterData("so-invoice-types", record.id)
        toast.add({ title: "Invoice type deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete invoice type",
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
      columnHelper.accessor("sit_invoice_type", {
        header: "Invoice Type",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("sit_invoice_type_description", { header: "Description" }),
      columnHelper.accessor("sit_group_inv", { header: "Invoice Group" }),
      columnHelper.accessor("sit_line_type", { header: "Line" }),
      columnHelper.accessor("sit_interface_to_gl", { header: "Interface GL" }),
      columnHelper.accessor("sit_interface_ar", { header: "Interface AR" }),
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
      if (editing) await updateMasterData("so-invoice-types", editing.id, values)
      else await createMasterData("so-invoice-types", values)
      toast.add({ title: editing ? "Invoice type updated" : "Invoice type created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save invoice type",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("so-invoice-types")
      await downloadExcel(result.data, excelColumns, "so-invoice-types.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export invoice types",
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
          <h1 className="text-2xl font-semibold tracking-tight">Invoice Type</h1>
          <p className="text-sm text-muted-foreground">Configure invoice behavior and GL account mappings.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "so-invoice-types.xlsx")}>
            <FileDownIcon />
            Template
          </Button>
          <ImportExcelDialog endpoint="so-invoice-types" title="Invoice Types" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon />
            Add invoice type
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
            placeholder="Search invoice types..."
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
          <DrawerHeader className="border-b px-4 py-3">
            <DrawerTitle>{editing ? "Edit Invoice Type" : "Create Invoice Type"}</DrawerTitle>
            <DrawerDescription>Configure identity, behavior, and GL posting mappings.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <div className="flex flex-col gap-6">
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Invoice identity</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="sit_invoice_type">Invoice Type *</FieldLabel>
                      <Input
                        id="sit_invoice_type"
                        value={String(values.sit_invoice_type ?? "")}
                        onChange={(event) => setField("sit_invoice_type", event.target.value)}
                        maxLength={10}
                        required
                      />
                      <FieldDescription>Unique invoice type code.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="sit_invoice_type_description">Description</FieldLabel>
                      <Input
                        id="sit_invoice_type_description"
                        value={String(values.sit_invoice_type_description ?? "")}
                        onChange={(event) => setField("sit_invoice_type_description", event.target.value)}
                        maxLength={30}
                      />
                    </Field>
                    <Field>
                      <FieldLabel>Invoice Group</FieldLabel>
                      <OptionCombobox
                        value={String(values.sit_group_inv ?? "")}
                        options={[
                          { value: "INVSLS", label: "INVSLS - Invoice Sales" },
                          { value: "INVCNDN", label: "INVCNDN - Invoice CNDN" },
                          { value: "INVSAMPLE", label: "INVSAMPLE - Invoice Sample" },
                        ]}
                        placeholder="Select invoice group"
                        onChange={(value) => setField("sit_group_inv", value)}
                      />
                    </Field>
                    <DcSwitch
                      label="Line Type"
                      value={values.sit_line_type}
                      onChange={(value) => setField("sit_line_type", value)}
                    />
                  </FieldGroup>
                </section>

                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Control flags</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <YnSwitch
                      label="Interface to GL"
                      value={values.sit_interface_to_gl}
                      onChange={(value) => setField("sit_interface_to_gl", value)}
                    />
                    <YnSwitch
                      label="Interface to AR"
                      value={values.sit_interface_ar}
                      onChange={(value) => setField("sit_interface_ar", value)}
                    />
                    <YnSwitch
                      label="Edit Header Allowed"
                      value={values.sit_edit_header_allowed}
                      onChange={(value) => setField("sit_edit_header_allowed", value)}
                    />
                    <YnSwitch
                      label="Edit Detail Allowed"
                      value={values.sit_edit_detail_allowed}
                      onChange={(value) => setField("sit_edit_detail_allowed", value)}
                    />
                    <YnSwitch
                      label="Manual Entry Allowed"
                      value={values.sit_manual_entry_allowed}
                      onChange={(value) => setField("sit_manual_entry_allowed", value)}
                    />
                  </FieldGroup>
                </section>

                {accountSections.map((section) => (
                  <section key={section.key} className="flex flex-col gap-4">
                    <div className="flex items-center gap-3">
                      <h3 className="text-sm font-semibold">{section.title}</h3>
                      <div className="h-px flex-1 bg-border" />
                    </div>
                    <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <DcSwitch
                        label="Account Type"
                        value={values[section.typeField]}
                        onChange={(value) => setField(section.typeField, value)}
                      />
                      <CoaBundleSelect
                        value={[
                          values[`${section.accountPrefix}_major1`],
                          values[`${section.accountPrefix}_major2`],
                          values[`${section.accountPrefix}_minor`],
                          values[`${section.accountPrefix}_analisys`],
                        ]
                          .filter(Boolean)
                          .join("-")}
                        accounts={coaAccounts}
                        onChange={(account) => {
                          setField(`${section.accountPrefix}_major1`, account.ad_major1)
                          setField(`${section.accountPrefix}_major2`, account.ad_major2)
                          setField(`${section.accountPrefix}_minor`, account.ad_minor)
                          setField(`${section.accountPrefix}_analisys`, account.ad_analisys)
                        }}
                      />
                      {section.costCenterField ? (
                        <Field>
                          <FieldLabel>Cost Center</FieldLabel>
                          <OptionCombobox
                            value={String(values[section.costCenterField] ?? "")}
                            options={costCenters.map((costCenter) => ({
                              value: costCenter.msc_code,
                              label: costCenter.msc_desc
                                ? `${costCenter.msc_code} - ${costCenter.msc_desc}`
                                : costCenter.msc_code,
                            }))}
                            placeholder="Select cost center"
                            onChange={(value) => setField(section.costCenterField!, value)}
                          />
                        </Field>
                      ) : null}
                    </FieldGroup>
                  </section>
                ))}

                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">User-defined labels</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="sit_user_define1">User Define 1</FieldLabel>
                      <Input
                        id="sit_user_define1"
                        value={String(values.sit_user_define1 ?? "")}
                        onChange={(event) => setField("sit_user_define1", event.target.value)}
                        maxLength={30}
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="sit_user_define2">User Define 2</FieldLabel>
                      <Input
                        id="sit_user_define2"
                        value={String(values.sit_user_define2 ?? "")}
                        onChange={(event) => setField("sit_user_define2", event.target.value)}
                        maxLength={30}
                      />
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
