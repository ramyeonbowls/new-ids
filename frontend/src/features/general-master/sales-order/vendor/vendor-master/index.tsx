import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { createColumnHelper, type PaginationState, type SortingState } from "@tanstack/react-table"
import {
  DownloadIcon,
  EllipsisIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  Trash2Icon,
  XIcon,
  ChevronRightIcon,
  ChevronLeftIcon,
  CheckIcon,
} from "lucide-react"

import { ServerDataTable } from "@/components/server-data-table"
import { Button } from "@/components/ui/button"
import { DatePicker } from "@/components/ui/date-picker"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { OptionCombobox } from "@/components/ui/option-combobox"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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

type Bank = {
  gvm_vendor_code2?: string | null
  gvm_index: number | string
  gvm_bank_group?: string | null
  gvm_bank_account_no?: string | null
  gvm_bank_name?: string | null
  gvm_bank_address?: string | null
  gvm_bank_currency?: string | null
}
type Product = {
  gvp_vendor_code2?: string | null
  gvp_prd_master_code: string
  gvp_disc_pct?: number | string | null
  gvp_disc_amt?: number | string | null
}
type Guarantee = {
  vbg_vendor_code2?: string | null
  vbg_bank_id: string
  vbg_account_no?: string | null
  vbg_account_name?: string | null
  vbg_desc?: string | null
  vbg_guarantee_date?: string | null
  vbg_guarantee_due_date?: string | null
  vbg_guarantee_amt?: number | string | null
  vbg_active_flag?: "Y" | "N" | null
}
type Row = {
  id: string
  gvm_vendor_code1: string
  gvm_vendor_code2: string | null
  gvm_vendor_name: string | null
  gvm_region_id: string | null
  gvm_entity_id: string | null
  gvm_branch_id: string | null
  [key: string]: unknown
  banks?: Bank[]
  products?: Product[]
  guarantees?: Guarantee[]
}
type Option = { value: string; label: string }

const excelColumns: ExcelColumn[] = [
  { key: "gvm_vendor_code1", header: "Vendor Code" },
  { key: "gvm_vendor_code2", header: "Vendor Code 2" },
  { key: "gvm_vendor_name", header: "Vendor Name" },
  { key: "gvm_region_id", header: "Region" },
  { key: "gvm_entity_id", header: "Entity" },
  { key: "gvm_branch_id", header: "Branch" },
]

export function VendorMasterPage() {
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
  const [banks, setBanks] = useState<Bank[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [guarantees, setGuarantees] = useState<Guarantee[]>([])
  const [saving, setSaving] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [options, setOptions] = useState<any>({
    regions: [],
    entities: [],
    branches: [],
    terms: [],
    categories: [],
    classifications: [],
    vendor_types: [],
    taxes: [],
    tax_types: [],
    po_types: [],
    po_return_types: [],
    currencies: [],
    bank_groups: [],
    product_lines: [],
  })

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
      const result = await listMasterData<Row>("vendor-masters", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load vendor masters",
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

  const loadOptions = useCallback(async (region = "", entity = "", branch = "") => {
    const params = new URLSearchParams()
    if (region) params.set("region", region)
    if (entity) params.set("entity", entity)
    if (branch) params.set("branch", branch)
    const token = sessionStorage.getItem("ids.auth.token")
    try {
      const response = await fetch(`/api/vendor-masters/options?${params}`, {
        headers: { Accept: "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message ?? "Could not load vendor options.")
      setOptions({
        regions: Array.isArray(data.regions) ? data.regions : [],
        entities: Array.isArray(data.entities) ? data.entities : [],
        branches: Array.isArray(data.branches) ? data.branches : [],
        terms: Array.isArray(data.terms) ? data.terms : [],
        categories: Array.isArray(data.categories) ? data.categories : [],
        classifications: Array.isArray(data.classifications) ? data.classifications : [],
        vendor_types: Array.isArray(data.vendor_types) ? data.vendor_types : [],
        taxes: Array.isArray(data.taxes) ? data.taxes : [],
        tax_types: Array.isArray(data.tax_types) ? data.tax_types : [],
        po_types: Array.isArray(data.po_types) ? data.po_types : [],
        po_return_types: Array.isArray(data.po_return_types) ? data.po_return_types : [],
        currencies: Array.isArray(data.currencies) ? data.currencies : [],
        bank_groups: Array.isArray(data.bank_groups) ? data.bank_groups : [],
        product_lines: Array.isArray(data.product_lines) ? data.product_lines : [],
      })
    } catch (cause) {
      toast.add({
        title: "Could not load vendor options",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }, [])

  useEffect(() => {
    void loadOptions()
  }, [loadOptions])

  const openDrawer = useCallback(
    (record: Row | null = null) => {
      setCurrentStep(0)
      setEditing(record)
      setValues(
        record
          ? { ...record }
          : {
              gvm_vendor_code2: "00",
              gvm_vendor_status: "Y",
              gvm_hold_payment: "N",
              gvm_buy_pay_code: "N",
              gvm_credit_limit_flag: "N",
              gvm_one_active_pr: "Y",
              gvm_val_gurantee: 0,
            },
      )
      setBanks(record?.banks?.map((bank) => ({ ...bank })) ?? [])
      setProducts(record?.products?.map((product) => ({ ...product })) ?? [])
      setGuarantees(record?.guarantees?.map((guarantee) => ({ ...guarantee })) ?? [])
      if (record) void loadOptions(record.gvm_region_id ?? "", record.gvm_entity_id ?? "", record.gvm_branch_id ?? "")
      setDrawerOpen(true)
    },
    [loadOptions],
  )

  const removeRecord = useCallback(
    async (record: Row) => {
      if (!(await confirmDelete("Delete vendor master?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("vendor-masters", record.id)
        toast.add({ title: "Vendor master deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete vendor master",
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
      columnHelper.accessor("gvm_vendor_code1", {
        header: "Vendor Code",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("gvm_vendor_name", { header: "Vendor Name" }),
      columnHelper.accessor("gvm_region_id", { header: "Region" }),
      columnHelper.accessor("gvm_entity_id", { header: "Entity" }),
      columnHelper.accessor("gvm_branch_id", { header: "Branch" }),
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
    if (!values.gvm_vendor_code1) {
      toast.add({ title: "Vendor Code 1 required", type: "validation" })
      return
    }
    setSaving(true)
    try {
      const payload = { ...values, banks, products, guarantees }
      if (editing) await updateMasterData("vendor-masters", editing.id, payload)
      else await createMasterData("vendor-masters", payload)
      toast.add({ title: editing ? "Vendor master updated" : "Vendor master created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save vendor master",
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
  function setRegion(value: string) {
    setField("gvm_region_id", value)
    setField("gvm_entity_id", "")
    setField("gvm_branch_id", "")
    void loadOptions(value)
  }
  function setEntity(value: string) {
    setField("gvm_entity_id", value)
    setField("gvm_branch_id", "")
    void loadOptions(String(values.gvm_region_id ?? ""), value)
  }
  function setBranch(value: string) {
    setField("gvm_branch_id", value)
    void loadOptions(String(values.gvm_region_id ?? ""), String(values.gvm_entity_id ?? ""), value)
  }

  const relation = (array: any[], value: string, label: string): Option[] =>
    (array ?? []).map((item) => ({
      value: String(item[value]),
      label: item[label] ? `${String(item[value])} - ${String(item[label])}` : String(item[value]),
    }))
  const regionOptions = relation(options.regions, "rg_region_code", "rg_region_desc")
  const entityOptions = relation(options.entities, "ge_entity_id", "ge_entity_desc")
  const branchOptions = relation(options.branches, "br_branch_id", "br_branch_desc")
  const categoryOptions = relation(options.categories, "gvo_vendor_category_code", "gvo_category_desc")
  const classificationOptions = relation(options.classifications, "gvc_vendor_class_code", "gvc_class_desc")
  const vendorTypeOptions = relation(options.vendor_types, "gvt_vendor_type_code", "gvt_type_desc")
  const termOptions = relation(options.terms, "gmt_term_id", "gmt_description")
  const taxOptions = relation(options.taxes, "gt_tax_id", "gt_tax_desc")
  const taxTypeOptions = relation(options.tax_types, "gmp_kode", "gmp_desc")
  const poTypeOptions = relation(options.po_types, "po_pt_po_type_code", "po_pt_description")
  const poReturnOptions = relation(options.po_return_types, "po_prt_po_type_code", "po_prt_description")
  const currencyOptions = relation(options.currencies, "cc_currency_code", "cc_currency_desc")
  const bankOptions = relation(options.bank_groups, "bg_group_id", "bg_group")
  const productOptions = relation(options.product_lines, "pl_prd_line_code", "pl_prd_line_desc")

  const field = (label: string, name: string, maxLength?: number, type: "text" | "number" = "text") => (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <Input
        type={type}
        value={String(values[name] ?? "")}
        onChange={(event) =>
          setField(
            name,
            type === "number" && event.target.value !== "" ? Number(event.target.value) : event.target.value,
          )
        }
        maxLength={maxLength}
      />
    </Field>
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SALES ORDER / VENDOR</p>
          <h1 className="text-2xl font-semibold">Vendor Master</h1>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={async () => {
              const r = await exportMasterData<Record<string, unknown>>("vendor-masters")
              await downloadExcel(r.data, excelColumns, "vendor-masters.xlsx")
            }}
          >
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon />
            Add vendor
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
            placeholder="Search vendors..."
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
      <Drawer
        open={drawerOpen}
        onOpenChange={(open) => {
          setDrawerOpen(open)
          if (!open) setCurrentStep(0)
        }}
        swipeDirection="right"
      >
        <DrawerContent className="!w-full !max-w-full sm:!w-[50vw] sm:!max-w-[50vw] flex h-full flex-col">
          <DrawerHeader className="flex-row justify-between border-b px-4 py-2 items-center">
            <div className="flex-auto">
              <DrawerTitle>{editing ? "Edit Vendor Master" : "Create Vendor Master"}</DrawerTitle>
              <DrawerDescription>Legacy Vendor Master form.</DrawerDescription>
            </div>
            <Button type="button" variant="ghost" onClick={() => setDrawerOpen(false)} className="h-8 w-4">
              <XIcon />
            </Button>
          </DrawerHeader>

          {/* <div className="border-b px-5 py-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">Step {currentStep + 1} of 6</p>
                <p className="text-xs text-muted-foreground">
                  {
                    [
                      "Main Information",
                      "Organization & Category",
                      "Tax Information",
                      "Banking & Agreements",
                      "Commercial & Purchasing",
                      "Review & Submit",
                    ][currentStep]
                  }
                </p>
              </div>
              <p className="text-xs text-muted-foreground">{Math.round(((currentStep + 1) / 6) * 100)}%</p>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className={`h-1.5 rounded-full ${index <= currentStep ? "bg-primary" : "bg-muted"}`} />
              ))}
            </div>
            <div className="mt-3 hidden grid-cols-6 gap-2 md:grid">
              {["Main", "Organization", "Tax", "Banking", "Commercial", "Review"].map((label, index) => (
                <p
                  key={label}
                  className={`text-center text-[11px] ${index === currentStep ? "font-semibold text-foreground" : "text-muted-foreground"}`}
                >
                  {label}
                </p>
              ))}
            </div>
          </div> */}

          <form
            onSubmit={(event) => {
              if (currentStep < 5) {
                event.preventDefault()
                setCurrentStep((step) => Math.min(step + 1, 5))
                return
              }
              void submit(event)
            }}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex-1 overflow-y-auto p-5">
              <div className="grid gap-5">
                {currentStep === 0 && (
                  <>
                    {/* Main */}
                    <section className="rounded-lg border p-4">
                      <h2 className="mb-4 text-sm font-semibold">Main</h2>
                      <div className="flex flex-col gap-4">
                        <FieldGroup className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                          {field("Vendor ID1", "gvm_vendor_code1", 7)}
                          {field("Vendor ID2", "gvm_vendor_code2", 7)}
                          {field("Short Name", "gvm_vendor_namekey", 8)}
                          {field("Long Name", "gvm_vendor_name", 100)}
                          {field("Address 1", "gvm_vendor_address1", 100)}
                          {field("Address 2", "gvm_vendor_address2", 100)}
                          {field("Address 3", "gvm_vendor_address3", 100)}
                          {field("City", "gvm_city", 30)}
                          {field("Zip Code", "gvm_zip_code", 10)}
                          {field("Country", "gvm_country", 30)}
                          {field("Phone", "gvm_phone", 20)}
                          {field("Fax", "gvm_fax", 20)}
                          {field("Email", "gvm_email", 30)}
                          {field("Contact Person", "gvm_contact_person", 50)}
                          {field("Language", "gvm_languange", 20)}
                          {field("Remark", "gvm_remark", 100)}
                          {field("Buy / Pay Type", "gvm_buy_pay_code", 1)}
                          {field("Pay To 1", "gvm_pay_to_vendor_code1", 7)}
                          {field("Pay To 2", "gvm_pay_to_vendor_code2", 3)}
                          {field("Payment Method", "gvm_payment_method", 6)}
                          {field("FOB", "gvm_fob", 10)}
                          {field("Vendor Discount %", "gvm_disc_pct", 5, "number")}
                          {field("Vendor Discount Amount", "gvm_disc_amount", 10, "number")}
                          {field("Lead Time", "gvm_lead_time", 5, "number")}
                          {field("Standard DOI", "gvm_standard_doi", 10, "number")}
                          {field("Target DOI", "gvm_target_doi", 10, "number")}

                          <Field>
                            <FieldLabel>Term Code</FieldLabel>
                            <OptionCombobox
                              value={String(values.gvm_terms_code ?? "")}
                              options={termOptions}
                              placeholder="Select term"
                              onChange={(value) => setField("gvm_terms_code", value)}
                            />
                          </Field>

                          <Field>
                            <FieldLabel>Status</FieldLabel>
                            <Input
                              value={String(values.gvm_vendor_status ?? "Y")}
                              onChange={(event) => setField("gvm_vendor_status", event.target.value)}
                              maxLength={1}
                            />
                          </Field>

                          <Field>
                            <FieldLabel>Credit Limit Flag</FieldLabel>
                            <Switch
                              checked={String(values.gvm_credit_limit_flag ?? "N") === "Y"}
                              onCheckedChange={(checked) => setField("gvm_credit_limit_flag", checked ? "Y" : "N")}
                            />
                          </Field>

                          {field("Credit Limit Amount", "gvm_credit_limit_amt", undefined, "number")}
                          {field("Credit Limit Use", "gvm_credit_limit_use", undefined, "number")}
                          {field("Credit Limit Outstanding", "gvm_credit_limit_outstanding", undefined, "number")}
                        </FieldGroup>
                      </div>
                    </section>
                  </>
                )}
                {currentStep === 1 && (
                  <>
                    {/* Area */}
                    <section className="rounded-lg border p-4">
                      <h2 className="mb-4 text-sm font-semibold">Area</h2>
                      <div className="flex flex-col gap-4">
                        <FieldGroup className="grid gap-4 md:grid-cols-3">
                          <Field>
                            <FieldLabel>Region</FieldLabel>
                            <OptionCombobox
                              value={String(values.gvm_region_id ?? "")}
                              options={regionOptions}
                              placeholder="Select region"
                              onChange={setRegion}
                            />
                          </Field>
                          <Field>
                            <FieldLabel>Entity</FieldLabel>
                            <OptionCombobox
                              value={String(values.gvm_entity_id ?? "")}
                              options={entityOptions}
                              placeholder="Select entity"
                              onChange={setEntity}
                              disabled={!values.gvm_region_id}
                            />
                          </Field>
                          <Field>
                            <FieldLabel>Branch</FieldLabel>
                            <OptionCombobox
                              value={String(values.gvm_branch_id ?? "")}
                              options={branchOptions}
                              placeholder="Select branch"
                              onChange={setBranch}
                              disabled={!values.gvm_entity_id}
                            />
                          </Field>
                        </FieldGroup>
                      </div>
                    </section>

                    {/* Category */}
                    <section className="rounded-lg border p-4">
                      <h2 className="mb-4 text-sm font-semibold">Category</h2>
                      <div className="flex flex-col gap-4">
                        <FieldGroup className="grid gap-4 md:grid-cols-2">
                          <Field>
                            <FieldLabel>Category</FieldLabel>
                            <OptionCombobox
                              value={String(values.gvm_category_code ?? "")}
                              options={categoryOptions}
                              placeholder="Select category"
                              onChange={(value) => setField("gvm_category_code", value)}
                            />
                          </Field>
                          <Field>
                            <FieldLabel>Classification</FieldLabel>
                            <OptionCombobox
                              value={String(values.gvm_classification_code ?? "")}
                              options={classificationOptions}
                              placeholder="Select classification"
                              onChange={(value) => setField("gvm_classification_code", value)}
                            />
                          </Field>
                          <Field>
                            <FieldLabel>Vendor Type</FieldLabel>
                            <OptionCombobox
                              value={String(values.gvm_vendor_type ?? "")}
                              options={vendorTypeOptions}
                              placeholder="Select vendor type"
                              onChange={(value) => setField("gvm_vendor_type", value)}
                            />
                          </Field>
                          {field("Ship Via", "gvm_ship_via", 10)}
                        </FieldGroup>
                      </div>
                    </section>
                  </>
                )}
                {currentStep === 2 && (
                  <>
                    {/* Tax */}
                    <section className="rounded-lg border p-4">
                      <h2 className="mb-4 text-sm font-semibold">Tax</h2>
                      <div className="flex flex-col gap-4">
                        <FieldGroup className="grid gap-4 md:grid-cols-2">
                          {field("NPWP", "gvm_tax_number", 50)}

                          <Field>
                            <FieldLabel>Tax Type</FieldLabel>
                            <OptionCombobox
                              value={String(values.gvm_no_tipe_pjk ?? "")}
                              options={taxTypeOptions}
                              placeholder="Select tax type"
                              onChange={(value) => setField("gvm_no_tipe_pjk", value)}
                            />
                          </Field>

                          {field("Tax Name", "gvm_tax_name", 100)}

                          <Field>
                            <FieldLabel>Other Tax Code</FieldLabel>
                            <OptionCombobox
                              value={String(values.gvm_oth_tax_code ?? "")}
                              options={taxOptions}
                              placeholder="Select tax"
                              onChange={(value) => setField("gvm_oth_tax_code", value)}
                            />
                          </Field>

                          {field("Tax ID", "gvm_tax_id", 15)}
                          {field("Tax Address 1", "gvm_tax_address1", 100)}
                          {field("Tax Address 2", "gvm_tax_address2", 100)}
                          {field("Tax Address 3", "gvm_tax_address3", 100)}
                          {field("Tax Address 4", "gvm_tax_address4", 100)}
                          {field("Country", "gvm_tax_country", 50)}
                          {field("City", "gvm_tax_city", 50)}
                          {field("Province", "gvm_tax_proviency", 50)}
                          {field("Pos Code", "gvm_tax_zip_code", 7)}
                          {field("Telephone", "gvm_tax_phone", 50)}
                          {field("Fax", "gvm_tax_fax", 50)}
                          {field("No PKP", "gvm_no_pkp", 30)}

                          <Field>
                            <FieldLabel>Tgl Kukuh</FieldLabel>
                            <DatePicker
                              value={String(values.gvm_tgl_pkp ?? "")}
                              onChange={(value) => setField("gvm_tgl_pkp", value)}
                              placeholder="Pick date"
                            />
                          </Field>

                          {field("Tax Email", "gvm_tax_email", 50)}
                        </FieldGroup>
                      </div>
                    </section>
                  </>
                )}
                {currentStep === 3 && (
                  <>
                    {/* Bank */}
                    <section className="rounded-lg border p-4">
                      <h2 className="mb-4 text-sm font-semibold">Bank</h2>
                      <div className="flex flex-col gap-4">
                        <div>
                          <div className="mb-3 flex justify-between">
                            <h2 className="text-sm font-semibold">Bank Accounts</h2>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                setBanks((current) => [
                                  ...current,
                                  {
                                    gvm_index: current.length + 1,
                                    gvm_vendor_code2: String(values.gvm_vendor_code2 ?? "00"),
                                  },
                                ])
                              }
                            >
                              <PlusIcon />
                              Add bank
                            </Button>
                          </div>

                          {banks.length === 0 ? (
                            <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                              No bank records.
                            </p>
                          ) : (
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Index</TableHead>
                                  <TableHead>Code 2</TableHead>
                                  <TableHead>Bank Name</TableHead>
                                  <TableHead>Currency</TableHead>
                                  <TableHead>Account No</TableHead>
                                  <TableHead>Address</TableHead>
                                  <TableHead />
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {banks.map((bank, index) => (
                                  <TableRow key={index}>
                                    <TableCell>
                                      <Input
                                        type="number"
                                        value={String(bank.gvm_index)}
                                        onChange={(event) =>
                                          setBanks((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, gvm_index: event.target.value } : item,
                                            ),
                                          )
                                        }
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <Input
                                        value={String(bank.gvm_vendor_code2 ?? "")}
                                        onChange={(event) =>
                                          setBanks((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, gvm_vendor_code2: event.target.value } : item,
                                            ),
                                          )
                                        }
                                        maxLength={7}
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <OptionCombobox
                                        value={String(bank.gvm_bank_group ?? "")}
                                        options={bankOptions}
                                        placeholder="Bank"
                                        onChange={(value) =>
                                          setBanks((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, gvm_bank_group: value } : item,
                                            ),
                                          )
                                        }
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <OptionCombobox
                                        value={String(bank.gvm_bank_currency ?? "")}
                                        options={currencyOptions}
                                        placeholder="Currency"
                                        onChange={(value) =>
                                          setBanks((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, gvm_bank_currency: value } : item,
                                            ),
                                          )
                                        }
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <Input
                                        value={String(bank.gvm_bank_account_no ?? "")}
                                        onChange={(event) =>
                                          setBanks((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, gvm_bank_account_no: event.target.value } : item,
                                            ),
                                          )
                                        }
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <Input
                                        value={String(bank.gvm_bank_address ?? "")}
                                        onChange={(event) =>
                                          setBanks((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, gvm_bank_address: event.target.value } : item,
                                            ),
                                          )
                                        }
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        onClick={() => setBanks((current) => current.filter((_, i) => i !== index))}
                                      >
                                        <Trash2Icon />
                                      </Button>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          )}
                        </div>
                      </div>
                    </section>

                    {/* Bank Guarantee */}
                    <section className="rounded-lg border p-4">
                      <h2 className="mb-4 text-sm font-semibold">Bank Guarantee</h2>
                      <div className="flex flex-col gap-4">
                        <div>
                          <div className="mb-3 flex justify-between">
                            <h2 className="text-sm font-semibold">Bank Guarantees</h2>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                setGuarantees((current) => [
                                  ...current,
                                  {
                                    vbg_vendor_code2: String(values.gvm_vendor_code2 ?? "00"),
                                    vbg_bank_id: "",
                                    vbg_active_flag: "Y",
                                  },
                                ])
                              }
                            >
                              <PlusIcon />
                              Add guarantee
                            </Button>
                          </div>

                          {guarantees.length === 0 ? (
                            <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                              No guarantee records.
                            </p>
                          ) : (
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Code 2</TableHead>
                                  <TableHead>Bank</TableHead>
                                  <TableHead>Account No</TableHead>
                                  <TableHead>Account Name</TableHead>
                                  <TableHead>Description</TableHead>
                                  <TableHead>Guarantee Date</TableHead>
                                  <TableHead>Due Date</TableHead>
                                  <TableHead>Amount</TableHead>
                                  <TableHead>Active</TableHead>
                                  <TableHead />
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {guarantees.map((guarantee, index) => (
                                  <TableRow key={index}>
                                    <TableCell>
                                      <Input
                                        value={String(guarantee.vbg_vendor_code2 ?? "")}
                                        onChange={(event) =>
                                          setGuarantees((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, vbg_vendor_code2: event.target.value } : item,
                                            ),
                                          )
                                        }
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <OptionCombobox
                                        value={guarantee.vbg_bank_id}
                                        options={bankOptions}
                                        placeholder="Select bank"
                                        onChange={(value) =>
                                          setGuarantees((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, vbg_bank_id: value } : item,
                                            ),
                                          )
                                        }
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <Input
                                        value={String(guarantee.vbg_account_no ?? "")}
                                        onChange={(event) =>
                                          setGuarantees((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, vbg_account_no: event.target.value } : item,
                                            ),
                                          )
                                        }
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <Input
                                        value={String(guarantee.vbg_account_name ?? "")}
                                        onChange={(event) =>
                                          setGuarantees((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, vbg_account_name: event.target.value } : item,
                                            ),
                                          )
                                        }
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <Input
                                        value={String(guarantee.vbg_desc ?? "")}
                                        onChange={(event) =>
                                          setGuarantees((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, vbg_desc: event.target.value } : item,
                                            ),
                                          )
                                        }
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <DatePicker
                                        value={String(guarantee.vbg_guarantee_date ?? "")}
                                        onChange={(value) =>
                                          setGuarantees((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, vbg_guarantee_date: value } : item,
                                            ),
                                          )
                                        }
                                        placeholder="Date"
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <DatePicker
                                        value={String(guarantee.vbg_guarantee_due_date ?? "")}
                                        onChange={(value) =>
                                          setGuarantees((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, vbg_guarantee_due_date: value } : item,
                                            ),
                                          )
                                        }
                                        placeholder="Due"
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <Input
                                        type="number"
                                        value={String(guarantee.vbg_guarantee_amt ?? "")}
                                        onChange={(event) =>
                                          setGuarantees((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, vbg_guarantee_amt: event.target.value } : item,
                                            ),
                                          )
                                        }
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <Switch
                                        checked={(guarantee.vbg_active_flag ?? "Y") === "Y"}
                                        onCheckedChange={(checked) =>
                                          setGuarantees((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, vbg_active_flag: checked ? "Y" : "N" } : item,
                                            ),
                                          )
                                        }
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        onClick={() =>
                                          setGuarantees((current) => current.filter((_, i) => i !== index))
                                        }
                                      >
                                        <Trash2Icon />
                                      </Button>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          )}
                        </div>
                      </div>
                    </section>
                  </>
                )}
                {currentStep === 4 && (
                  <>
                    {/* Return & Claim */}
                    <section className="rounded-lg border p-4">
                      <h2 className="mb-4 text-sm font-semibold">Return & Claim</h2>
                      <div className="flex flex-col gap-4">
                        <FieldGroup className="grid gap-4 md:grid-cols-2">
                          {field("Return Term & Cond", "gvm_return_term", 20)}
                          {field("Dana Promo Base Disc", "gvm_dnp_base_disc", 2)}
                          {field("Damage Allowance (%)", "gvm_dmg_allow", undefined, "number")}
                          {field("Claim Promo", "gvm_claim_promo", 30)}
                        </FieldGroup>
                      </div>
                    </section>

                    {/* Product */}
                    <section className="rounded-lg border p-4">
                      <h2 className="mb-4 text-sm font-semibold">Product</h2>
                      <div className="flex flex-col gap-4">
                        <div>
                          <div className="mb-3 flex justify-between">
                            <h2 className="text-sm font-semibold">Vendor Products</h2>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                setProducts((current) => [
                                  ...current,
                                  {
                                    gvp_vendor_code2: String(values.gvm_vendor_code2 ?? "00"),
                                    gvp_prd_master_code: "",
                                  },
                                ])
                              }
                            >
                              <PlusIcon />
                              Add product
                            </Button>
                          </div>

                          {products.length === 0 ? (
                            <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                              No product records.
                            </p>
                          ) : (
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Code 2</TableHead>
                                  <TableHead>Product Line</TableHead>
                                  <TableHead>Disc %</TableHead>
                                  <TableHead>Disc Amount</TableHead>
                                  <TableHead />
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {products.map((product, index) => (
                                  <TableRow key={index}>
                                    <TableCell>
                                      <Input
                                        value={String(product.gvp_vendor_code2 ?? "")}
                                        onChange={(event) =>
                                          setProducts((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, gvp_vendor_code2: event.target.value } : item,
                                            ),
                                          )
                                        }
                                        maxLength={3}
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <OptionCombobox
                                        value={product.gvp_prd_master_code}
                                        options={productOptions}
                                        placeholder="Select product line"
                                        onChange={(value) =>
                                          setProducts((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, gvp_prd_master_code: value } : item,
                                            ),
                                          )
                                        }
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <Input
                                        type="number"
                                        value={String(product.gvp_disc_pct ?? "")}
                                        onChange={(event) =>
                                          setProducts((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, gvp_disc_pct: event.target.value } : item,
                                            ),
                                          )
                                        }
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <Input
                                        type="number"
                                        value={String(product.gvp_disc_amt ?? "")}
                                        onChange={(event) =>
                                          setProducts((current) =>
                                            current.map((item, i) =>
                                              i === index ? { ...item, gvp_disc_amt: event.target.value } : item,
                                            ),
                                          )
                                        }
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        onClick={() => setProducts((current) => current.filter((_, i) => i !== index))}
                                      >
                                        <Trash2Icon />
                                      </Button>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          )}
                        </div>
                      </div>
                    </section>

                    {/* PO & AP */}
                    <section className="rounded-lg border p-4">
                      <h2 className="mb-4 text-sm font-semibold">PO & AP</h2>
                      <div className="flex flex-col gap-4">
                        <FieldGroup className="grid gap-4 md:grid-cols-2">
                          <Field>
                            <FieldLabel>PO Order Type</FieldLabel>
                            <OptionCombobox
                              value={String(values.gvm_po_type ?? "")}
                              options={poTypeOptions}
                              placeholder="Select PO type"
                              onChange={(value) => setField("gvm_po_type", value)}
                            />
                          </Field>
                          <Field>
                            <FieldLabel>PO Return Type (Good)</FieldLabel>
                            <OptionCombobox
                              value={String(values.gvm_po_retur_type_good ?? "")}
                              options={poReturnOptions}
                              placeholder="Select good return"
                              onChange={(value) => setField("gvm_po_retur_type_good", value)}
                            />
                          </Field>
                          <Field>
                            <FieldLabel>PO Return Type (Hold)</FieldLabel>
                            <OptionCombobox
                              value={String(values.gvm_po_retur_type_hold ?? "")}
                              options={poReturnOptions}
                              placeholder="Select hold return"
                              onChange={(value) => setField("gvm_po_retur_type_hold", value)}
                            />
                          </Field>
                          <Field>
                            <FieldLabel>PO Return Type (Bad)</FieldLabel>
                            <OptionCombobox
                              value={String(values.gvm_po_retur_type_bad ?? "")}
                              options={poReturnOptions}
                              placeholder="Select bad return"
                              onChange={(value) => setField("gvm_po_retur_type_bad", value)}
                            />
                          </Field>
                        </FieldGroup>
                      </div>
                    </section>
                  </>
                )}

                {currentStep === 5 && (
                  <div className="grid gap-5">
                    <section className="rounded-lg border p-4">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <div>
                          <h2 className="text-sm font-semibold">Vendor Master Fields</h2>
                          <p className="text-xs text-muted-foreground">All scalar fields from the five data steps.</p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <Button type="button" size="sm" variant="outline" onClick={() => setCurrentStep(0)}>
                            Main
                          </Button>
                          <Button type="button" size="sm" variant="outline" onClick={() => setCurrentStep(1)}>
                            Organization
                          </Button>
                          <Button type="button" size="sm" variant="outline" onClick={() => setCurrentStep(2)}>
                            Tax
                          </Button>
                          <Button type="button" size="sm" variant="outline" onClick={() => setCurrentStep(4)}>
                            Commercial
                          </Button>
                        </div>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {Object.entries(values)
                          .filter(
                            ([key, value]) =>
                              key !== "id" &&
                              !Array.isArray(value) &&
                              (value === null || ["string", "number", "boolean"].includes(typeof value)),
                          )
                          .map(([key, value]) => (
                            <div key={key} className="min-w-0 rounded-md bg-muted/40 px-3 py-2">
                              <p className="text-xs text-muted-foreground">{key.replace(/_/g, " ")}</p>
                              <p className="break-words text-sm font-medium">
                                {value === null || value === "" ? "—" : String(value)}
                              </p>
                            </div>
                          ))}
                      </div>
                    </section>

                    <section className="rounded-lg border p-4">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <h2 className="text-sm font-semibold">Bank Accounts ({banks.length})</h2>
                        <Button type="button" size="sm" variant="outline" onClick={() => setCurrentStep(3)}>
                          Edit
                        </Button>
                      </div>
                      {banks.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No bank records.</p>
                      ) : (
                        <div className="grid gap-3 md:grid-cols-2">
                          {banks.map((bank, index) => (
                            <div key={index} className="rounded-md border p-3">
                              <p className="mb-2 text-sm font-semibold">Bank {index + 1}</p>
                              {Object.entries(bank).map(([key, value]) => (
                                <div key={key} className="flex justify-between gap-3 border-b py-1 last:border-0">
                                  <span className="text-xs text-muted-foreground">{key.replace(/_/g, " ")}</span>
                                  <span className="break-all text-right text-xs">
                                    {value == null || value === "" ? "—" : String(value)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      )}
                    </section>

                    <section className="rounded-lg border p-4">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <h2 className="text-sm font-semibold">Bank Guarantees ({guarantees.length})</h2>
                        <Button type="button" size="sm" variant="outline" onClick={() => setCurrentStep(3)}>
                          Edit
                        </Button>
                      </div>
                      {guarantees.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No guarantee records.</p>
                      ) : (
                        <div className="grid gap-3 md:grid-cols-2">
                          {guarantees.map((guarantee, index) => (
                            <div key={index} className="rounded-md border p-3">
                              <p className="mb-2 text-sm font-semibold">Guarantee {index + 1}</p>
                              {Object.entries(guarantee).map(([key, value]) => (
                                <div key={key} className="flex justify-between gap-3 border-b py-1 last:border-0">
                                  <span className="text-xs text-muted-foreground">{key.replace(/_/g, " ")}</span>
                                  <span className="break-all text-right text-xs">
                                    {value == null || value === "" ? "—" : String(value)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      )}
                    </section>

                    <section className="rounded-lg border p-4">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <h2 className="text-sm font-semibold">Products ({products.length})</h2>
                        <Button type="button" size="sm" variant="outline" onClick={() => setCurrentStep(4)}>
                          Edit
                        </Button>
                      </div>
                      {products.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No product records.</p>
                      ) : (
                        <div className="grid gap-3 md:grid-cols-2">
                          {products.map((product, index) => (
                            <div key={index} className="rounded-md border p-3">
                              <p className="mb-2 text-sm font-semibold">Product {index + 1}</p>
                              {Object.entries(product).map(([key, value]) => (
                                <div key={key} className="flex justify-between gap-3 border-b py-1 last:border-0">
                                  <span className="text-xs text-muted-foreground">{key.replace(/_/g, " ")}</span>
                                  <span className="break-all text-right text-xs">
                                    {value == null || value === "" ? "—" : String(value)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  </div>
                )}
              </div>
            </div>

            <DrawerFooter className="grid grid-cols-3 items-center border-t px-4 py-3">
              {/* Left: Cancel & Back */}
              <div className="flex items-center justify-start gap-2">
                {currentStep > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setCurrentStep((step) => Math.max(step - 1, 0))}
                  >
                    <ChevronLeftIcon className="size-4" />
                    Back
                  </Button>
                )}
              </div>

              {/* Center: Step Progress Indicator */}
              <div className="mx-auto flex w-full max-w-[180px] items-center justify-center gap-1.5">
                {Array.from({ length: 6 }, (_, index) => {
                  const isActive = index === currentStep
                  const isCompleted = index < currentStep

                  return (
                    <div
                      key={index}
                      className={`h-1.5 rounded-full transition-all duration-300 ease-out ${
                        isActive ? "w-8 bg-primary" : isCompleted ? "w-3 bg-primary/60" : "w-3 bg-muted"
                      }`}
                    />
                  )
                })}
              </div>

              {/* Right: Next or Submit */}
              <div className="flex items-center justify-end">
                {currentStep < 5 ? (
                  <Button type="button" onClick={() => setCurrentStep((step) => Math.min(step + 1, 5))}>
                    Next
                    <ChevronRightIcon className="size-4" />
                  </Button>
                ) : (
                  <Button type="submit" disabled={saving}>
                    <CheckIcon className="size-4" />
                    {saving ? "Saving..." : editing ? "Update" : "Save"}
                  </Button>
                )}
              </div>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
