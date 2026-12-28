import { Fragment, useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react"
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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { OptionCombobox, type ComboboxOption } from "@/components/ui/option-combobox"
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
  gp_entity: string
  gp_branch: string
  gp_batch_source: string | null
  gp_journal_type: string | null
}
type Reference = Record<string, string | null>

const segmentLengths = { major1: 2, major2: 4, minor: 3, analisys: 2 } as const
const coaKeys = Object.keys(segmentLengths) as (keyof typeof segmentLengths)[]

type Account = { prefix: string; title: string; extras: [string, string, number][] }

function fullAccount(prefix: string, title: string, entity = 2, branch = 2, costCenter = true): Account {
  return {
    prefix,
    title,
    extras: [
      ["entity", "Entity", entity],
      ["branch", "Branch", branch],
      ["division", "Division", 2],
      ["department", "Department", 2],
      ["filler", "Filler", 3],
      ...(costCenter ? ([["cc_code", "Cost Center", 10]] as Account["extras"]) : []),
    ],
  }
}

function shortAccount(prefix: string, title: string): Account {
  return {
    prefix,
    title,
    extras: [
      ["entity", "Entity", 10],
      ["branch", "Branch", 10],
    ],
  }
}

const accounts: Account[] = [
  fullAccount("gp_ar_gl", "AR Account", 20, 20, false),
  fullAccount("gp_disc_gl", "Discount Account"),
  fullAccount("gp_inc_coll", "Incentive Collection Account"),
  fullAccount("gp_profit_rate", "Profit Rate Account"),
  fullAccount("gp_lost_rate", "Lost Rate Account"),
  fullAccount("gp_ar_write_gl", "AR Write Off Account"),
  fullAccount("gp_ar_clear_gl", "AR Clearing Account"),
  fullAccount("gp_ar_charges_gl", "AR Charges Account", 2, 10),
  fullAccount("gp_ar_stamp", "AR Stamp Account"),
  fullAccount("gp_ar_other", "AR Other Account"),
  shortAccount("gp_downpay", "Down Payment Account"),
  shortAccount("gp_girorcp", "Giro Receipt Account"),
  shortAccount("gp_bt", "BT Account"),
  shortAccount("gp_titipan", "Titipan Account"),
]

const voucherFields = [
  ["gp_vt_for_incentive_payment", "Voucher Type for Incentive Payment"],
  ["gp_vt_for_commision_payment", "Voucher Type for Commission Payment"],
  ["gp_vt_for_um_receipt", "Voucher Type for UM Receipt"],
  ["gp_vt_for_collection_receipt", "Voucher Type for Collection Receipt"],
] as const

const limits = [
  ["gp_max_diff_decimal", "gp_max_diff_flag", "Max Difference"],
  ["gp_max_pay_decimal", "gp_max_pay_flag", "Max Payment"],
  ["gp_max_oth_decimal", "gp_max_oth_flag", "Max Other"],
] as const

const excelColumns: ExcelColumn[] = [
  "gp_region",
  "gp_entity",
  "gp_branch",
  "gp_division",
  ...voucherFields.map(([key]) => key),
  "gp_batch_source",
  "gp_journal_type",
  "gp_max_write_off_amount",
  ...limits.flatMap(([amount, flag]) => [amount, flag]),
  "gp_ar_from_dth",
  ...accounts.flatMap((account) =>
    [...coaKeys, ...account.extras.map(([key]) => key)].map((key) => `${account.prefix}_${key}`),
  ),
].map((key) => ({ key, header: key }))

const defaults = { gp_max_diff_flag: "N", gp_max_pay_flag: "N", gp_max_oth_flag: "N", gp_ar_from_dth: "N" }

const references = [
  "branches",
  "cb-voucher-types",
  "gl-batch-sources",
  "gl-journal-types",
  "gl-master-coa",
  "gl-cost-centers",
]

const none: ComboboxOption = { value: "", label: "- None -" }

function toOptions(rows: Reference[] | undefined, code: string, description: string): ComboboxOption[] {
  const options = new Map<string, ComboboxOption>()
  for (const row of rows ?? []) {
    const value = String(row[code] ?? "")
    options.set(value, { value, label: row[description] ? `${value} - ${row[description]}` : value })
  }
  return [none, ...options.values()]
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        <div className="h-px flex-1 bg-border" />
      </div>
      <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">{children}</FieldGroup>
    </section>
  )
}

export function ARGeneralParameterPage() {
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
  const [lookups, setLookups] = useState<Reference[][]>([])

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
      const result = await listMasterData<Row>("ar-general-parameters", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load AR general parameters",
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
      void Promise.all(
        references.map((path) => listMasterData<Reference>(path, new URLSearchParams({ per_page: "100" }))),
      )
        .then((results) => setLookups(results.map((result) => result.data)))
        .catch(() => toast.add({ title: "Could not load AR general parameter references", type: "error" }))
    }, 0)
    return () => window.clearTimeout(timeout)
  }, [])

  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : { ...defaults })
    setDrawerOpen(true)
  }, [])

  const removeRecord = useCallback(
    async (record: Row) => {
      if (
        !(await confirmDelete(
          "Delete AR general parameter?",
          `${record.gp_entity} / ${record.gp_branch} will be permanently deleted. This action cannot be undone.`,
        ))
      )
        return
      try {
        await deleteMasterData("ar-general-parameters", record.id)
        toast.add({ title: "System usage deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete AR general parameter",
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
      columnHelper.accessor("gp_entity", {
        header: "Entity",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("gp_branch", { header: "Branch" }),
      columnHelper.accessor("gp_batch_source", { header: "Batch Source" }),
      columnHelper.accessor("gp_journal_type", { header: "Journal Type" }),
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

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!values.gp_entity || !values.gp_branch) {
      toast.add({ title: "Entity and Branch are required", type: "warning" })
      return
    }
    setSaving(true)
    try {
      if (editing) await updateMasterData("ar-general-parameters", editing.id, values)
      else await createMasterData("ar-general-parameters", values)
      toast.add({ title: editing ? "System usage updated" : "System usage created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save AR general parameter",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("ar-general-parameters")
      await downloadExcel(result.data, excelColumns, "ar-general-parameters.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export AR general parameters",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  function setField(name: string, value: unknown) {
    setValues((current) => ({ ...current, [name]: value }))
  }

  const [branches, voucherTypes, batchSources, journalTypes, coaAccounts, costCenters] = lookups
  const coaCode = (row: Record<string, unknown>, prefix: string) =>
    coaKeys
      .map((key) => row[`${prefix}_${key}`])
      .filter(Boolean)
      .join("-")
  const coaOptions = [
    none,
    ...(coaAccounts ?? []).map((account) => {
      const code = coaCode(account, "ad")
      return { value: code, label: account.ad_description ? `${code} - ${account.ad_description}` : code }
    }),
  ]

  function setAccount(prefix: string, code: string) {
    const account = coaAccounts?.find((item) => coaCode(item, "ad") === code)
    setValues((current) => ({
      ...current,
      ...Object.fromEntries(coaKeys.map((key) => [`${prefix}_${key}`, account?.[`ad_${key}`] ?? null])),
    }))
  }

  function combobox(name: string, label: string, options: ComboboxOption[]) {
    return (
      <Field key={name}>
        <FieldLabel>{label}</FieldLabel>
        <OptionCombobox
          value={String(values[name] ?? "")}
          options={options}
          placeholder={`Select ${label}`}
          onChange={(value) => setField(name, value)}
        />
      </Field>
    )
  }

  function input(name: string, label: string, props: React.ComponentProps<typeof Input>) {
    return (
      <Field key={name}>
        <FieldLabel htmlFor={name}>{label}</FieldLabel>
        <Input
          id={name}
          value={String(values[name] ?? "")}
          onChange={(event) => setField(name, event.target.value)}
          {...props}
        />
      </Field>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / AR MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">AR General Parameter</h1>
          <p className="text-sm text-muted-foreground">
            Configure AR accounts, voucher types, and limits per entity and branch.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => void downloadExcelTemplate(excelColumns, "ar-general-parameters.xlsx")}
          >
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="ar-general-parameters" title="AR General Parameters" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add AR general parameter
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground size-4" />
          <Input
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                setPagination((current) => ({ ...current, pageIndex: 0 }))
                setSearch(searchDraft)
              }
            }}
            placeholder="Search AR general parameters..."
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
          <DrawerHeader className="border-b px-4 py-2">
            <DrawerTitle>{editing ? "Edit AR General Parameter" : "Create AR General Parameter"}</DrawerTitle>
            <DrawerDescription>One parameter set per entity and branch.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <div className="flex flex-col gap-6">
                <Section title="Organization">
                  <Field>
                    <FieldLabel>Entity *</FieldLabel>
                    <OptionCombobox
                      value={String(values.gp_entity ?? "")}
                      options={toOptions(branches, "br_entity", "")}
                      placeholder="Select Entity"
                      onChange={(value) => setValues((current) => ({ ...current, gp_entity: value, gp_branch: "" }))}
                    />
                  </Field>
                  {combobox(
                    "gp_branch",
                    "Branch *",
                    toOptions(
                      branches?.filter((branch) => branch.br_entity === values.gp_entity),
                      "br_branch_id",
                      "br_branch_desc",
                    ),
                  )}
                  {input("gp_region", "Region", { maxLength: 20 })}
                  {input("gp_division", "Division", { maxLength: 20 })}
                </Section>

                <Section title="Voucher types and posting">
                  {voucherFields.map(([name, label]) =>
                    combobox(name, label, toOptions(voucherTypes, "cb_voucher_type_id", "cb_description")),
                  )}
                  {combobox(
                    "gp_batch_source",
                    "Batch Source",
                    toOptions(batchSources, "bsc_batch_source", "bsc_batch_source_description"),
                  )}
                  {combobox(
                    "gp_journal_type",
                    "Journal Type",
                    toOptions(journalTypes, "jtc_journal_type", "jtc_journal_type_description"),
                  )}
                </Section>

                <Section title="Limits and controls">
                  {input("gp_max_write_off_amount", "Max Write Off Amount", { type: "number", min: 0, step: 1 })}
                  <YnSwitch
                    label="AR From DTH"
                    value={values.gp_ar_from_dth}
                    onChange={(value) => setField("gp_ar_from_dth", value)}
                  />
                  {limits.map(([amount, flag, label]) => (
                    <Fragment key={amount}>
                      {input(amount, `${label} Amount`, { type: "number", min: 0, step: "0.01" })}
                      <YnSwitch label={label} value={values[flag]} onChange={(value) => setField(flag, value)} />
                    </Fragment>
                  ))}
                </Section>

                {accounts.map((account) => (
                  <Section key={account.prefix} title={account.title}>
                    <Field>
                      <FieldLabel>Chart of Account</FieldLabel>
                      <OptionCombobox
                        value={coaCode(values, account.prefix)}
                        options={coaOptions}
                        placeholder="Select Chart of Account"
                        onChange={(code) => setAccount(account.prefix, code)}
                      />
                    </Field>
                    {account.extras.map(([key, label, maxLength]) => {
                      const name = `${account.prefix}_${key}`
                      return key === "cc_code"
                        ? combobox(name, label, toOptions(costCenters, "msc_code", "msc_desc"))
                        : input(name, label, { maxLength })
                    })}
                  </Section>
                ))}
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
