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
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp"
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
  ad_major1: string
  ad_major2: string
  ad_minor: string
  ad_analisys: string
  ad_name_key: string | null
  ad_description: string | null
  ad_account_type: string | null
  ad_usage: string | null
  ad_eliminated: string | null
  ad_tax_code: string | null
  ad_gl_group_interface_flag: string | null
  ad_saldo_normal: string
  ad_manual_entry: string | null
  ad_grp_rpt: string | null
  coa_cct: string | null
  coa_dtl: string | null
  coa_ea: string | null
  coa_gli: string | null
  coa_manualtxn: string | null
}

type AccountType = {
  at_account_type: string
  at_account_type_description: string | null
}

type Tax = {
  gt_tax_id: string
  gt_tax_desc: string | null
}

type SystemUsage = {
  jtc_system_usage: string
  jtc_system_usage_description: string
}

const excelColumns: ExcelColumn[] = [
  { key: "ad_major1", header: "ad_major1" },
  { key: "ad_major2", header: "ad_major2" },
  { key: "ad_minor", header: "ad_minor" },
  { key: "ad_analisys", header: "ad_analisys" },
  { key: "ad_name_key", header: "ad_name_key" },
  { key: "ad_description", header: "ad_description" },
  { key: "ad_account_type", header: "ad_account_type" },
  { key: "ad_usage", header: "ad_usage" },
  { key: "ad_eliminated", header: "ad_eliminated" },
  { key: "ad_tax_code", header: "ad_tax_code" },
  { key: "ad_gl_group_interface_flag", header: "ad_gl_group_interface_flag" },
  { key: "ad_saldo_normal", header: "ad_saldo_normal" },
  { key: "ad_manual_entry", header: "ad_manual_entry" },
  { key: "ad_grp_rpt", header: "ad_grp_rpt" },
  { key: "coa_cct", header: "coa_cct" },
  { key: "coa_dtl", header: "coa_dtl" },
  { key: "coa_ea", header: "coa_ea" },
  { key: "coa_gli", header: "coa_gli" },
  { key: "coa_manualtxn", header: "coa_manualtxn" },
]

export function MasterCOAPage() {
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
  const [accountTypes, setAccountTypes] = useState<AccountType[]>([])
  const [taxes, setTaxes] = useState<Tax[]>([])
  const [systemUsages, setSystemUsages] = useState<SystemUsage[]>([])

  const chartOfAccount = [
    String(values.ad_major1 ?? "").trim(),
    String(values.ad_major2 ?? "").trim(),
    String(values.ad_minor ?? "").trim(),
    String(values.ad_analisys ?? "").trim(),
  ]
    .filter(Boolean)
    .join("-")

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
      const result = await listMasterData<Row>("gl-master-coa", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load Master COA",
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
        listMasterData<AccountType>("gl-account-types", new URLSearchParams({ per_page: "100" })),
        listMasterData<Tax>("master-taxes", new URLSearchParams({ per_page: "100" })),
        listMasterData<SystemUsage>("gl-system-usages", new URLSearchParams({ per_page: "100" })),
      ])
        .then(([accountTypeResult, taxResult, systemUsageResult]) => {
          setAccountTypes(accountTypeResult.data)
          setTaxes(taxResult.data)
          setSystemUsages(systemUsageResult.data)
        })
        .catch(() => {
          toast.add({ title: "Could not load COA references", type: "error" })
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
            ad_saldo_normal: "D",
            ad_manual_entry: "N",
            coa_cct: "N",
            coa_dtl: "N",
            coa_ea: "N",
            coa_gli: "N",
            coa_manualtxn: "N",
          },
    )
    setDrawerOpen(true)
  }, [])

  const removeRecord = useCallback(
    async (record: Row) => {
      const accountCode = [record.ad_major1, record.ad_major2, record.ad_minor, record.ad_analisys].join("-")
      if (
        !(await confirmDelete(
          "Delete COA account?",
          `${accountCode} will be permanently deleted. This action cannot be undone.`,
        ))
      )
        return
      try {
        await deleteMasterData("gl-master-coa", record.id)
        toast.add({ title: "COA account deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete COA account",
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
      columnHelper.display({
        id: "account_code",
        header: "Account Code",
        cell: ({ row }) => (
          <span className="font-medium">
            {[row.original.ad_major1, row.original.ad_major2, row.original.ad_minor, row.original.ad_analisys].join(
              "-",
            )}
          </span>
        ),
      }),
      columnHelper.accessor("ad_name_key", { header: "Name Key" }),
      columnHelper.accessor("ad_description", { header: "Description" }),
      columnHelper.accessor("ad_account_type", { header: "Account Type" }),
      columnHelper.accessor("ad_saldo_normal", { header: "Balance" }),
      columnHelper.accessor("ad_grp_rpt", { header: "Report" }),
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
    setSaving(true)
    try {
      if (editing) await updateMasterData("gl-master-coa", editing.id, values)
      else await createMasterData("gl-master-coa", values)
      toast.add({ title: editing ? "COA account updated" : "COA account created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save COA account",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("gl-master-coa")
      await downloadExcel(result.data, excelColumns, "gl-master-coa.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export Master COA",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  function setField(name: string, value: unknown) {
    setValues((current) => ({ ...current, [name]: value }))
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / GL MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Master COA</h1>
          <p className="text-sm text-muted-foreground">Manage chart of account descriptions and classifications.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "gl-master-coa.xlsx")}>
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="gl-master-coa" title="Master COA" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add account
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
            placeholder="Search COA accounts..."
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
          <DrawerHeader className="border-b px-4 py-2">
            <DrawerTitle>{editing ? "Edit Master COA" : "Create Master COA"}</DrawerTitle>
            <DrawerDescription>Enter account segments and COA attributes.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="gap-6">
                <FieldSet>
                  <FieldLegend>Account identity</FieldLegend>
                  <Field>
                    <FieldLabel>Chart of Account</FieldLabel>
                    <div className="flex items-center gap-1">
                      <InputOTP maxLength={2} value={String(values.ad_major1 ?? "")} readOnly>
                        <InputOTPGroup>
                          {[0, 1].map((index) => (
                            <InputOTPSlot key={index} index={index} />
                          ))}
                        </InputOTPGroup>
                      </InputOTP>
                      <InputOTPSeparator />
                      <InputOTP maxLength={4} value={String(values.ad_major2 ?? "")} readOnly>
                        <InputOTPGroup>
                          {[0, 1, 2, 3].map((index) => (
                            <InputOTPSlot key={index} index={index} />
                          ))}
                        </InputOTPGroup>
                      </InputOTP>
                      <InputOTPSeparator />
                      <InputOTP maxLength={3} value={String(values.ad_minor ?? "")} readOnly>
                        <InputOTPGroup>
                          {[0, 1, 2].map((index) => (
                            <InputOTPSlot key={index} index={index} />
                          ))}
                        </InputOTPGroup>
                      </InputOTP>
                      <InputOTPSeparator />
                      <InputOTP maxLength={2} value={String(values.ad_analisys ?? "")} readOnly>
                        <InputOTPGroup>
                          {[0, 1].map((index) => (
                            <InputOTPSlot key={index} index={index} />
                          ))}
                        </InputOTPGroup>
                      </InputOTP>
                    </div>
                    <FieldDescription>{chartOfAccount || "Major 1 - Major 2 - Minor - Analysis"}</FieldDescription>
                  </Field>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {[
                      ["ad_major1", "Major 1", 2],
                      ["ad_major2", "Major 2", 4],
                      ["ad_minor", "Minor", 3],
                      ["ad_analisys", "Analysis", 2],
                    ].map(([name, label, length]) => (
                      <Field key={String(name)}>
                        <FieldLabel htmlFor={String(name)}>{String(label)} *</FieldLabel>
                        <InputOTP
                          id={String(name)}
                          maxLength={Number(length)}
                          value={String(values[String(name)] ?? "")}
                          onChange={(value) => setField(String(name), value)}
                        >
                          <InputOTPGroup>
                            {Array.from({ length: Number(length) }).map((_, index) => (
                              <InputOTPSlot key={index} index={index} />
                            ))}
                          </InputOTPGroup>
                        </InputOTP>
                        <FieldDescription>{length} digit account segment.</FieldDescription>
                      </Field>
                    ))}
                    <Field>
                      <FieldLabel htmlFor="ad_name_key">Name Key</FieldLabel>
                      <Input
                        id="ad_name_key"
                        value={String(values.ad_name_key ?? "")}
                        onChange={(event) => setField("ad_name_key", event.target.value)}
                        maxLength={100}
                      />
                      <FieldDescription>Maximum 100 characters.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="ad_description">Description</FieldLabel>
                      <Input
                        id="ad_description"
                        value={String(values.ad_description ?? "")}
                        onChange={(event) => setField("ad_description", event.target.value)}
                        maxLength={200}
                      />
                      <FieldDescription>Maximum 200 characters.</FieldDescription>
                    </Field>
                  </div>
                </FieldSet>

                <FieldSet>
                  <FieldLegend>Classification & relations</FieldLegend>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel>Account Type</FieldLabel>
                      <Select
                        value={String(values.ad_account_type ?? "")}
                        onValueChange={(value) => setField("ad_account_type", value)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select account type" />
                        </SelectTrigger>
                        <SelectContent>
                          {accountTypes.map((type) => (
                            <SelectItem key={type.at_account_type} value={type.at_account_type}>
                              {type.at_account_type}
                              {type.at_account_type_description ? ` - ${type.at_account_type_description}` : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldDescription>Linked to GL Account Type master.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel>System Usage</FieldLabel>
                      <Select
                        value={String(values.ad_usage ?? "")}
                        onValueChange={(value) => setField("ad_usage", value)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select system usage" />
                        </SelectTrigger>
                        <SelectContent>
                          {systemUsages.map((usage) => (
                            <SelectItem key={usage.jtc_system_usage} value={usage.jtc_system_usage}>
                              {usage.jtc_system_usage} - {usage.jtc_system_usage_description}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldDescription>Defines which system module uses this account.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel>Tax Code</FieldLabel>
                      <Select
                        value={String(values.ad_tax_code ?? "")}
                        onValueChange={(value) => setField("ad_tax_code", value)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select tax code" />
                        </SelectTrigger>
                        <SelectContent>
                          {taxes.map((tax) => (
                            <SelectItem key={tax.gt_tax_id} value={tax.gt_tax_id}>
                              {tax.gt_tax_id}
                              {tax.gt_tax_desc ? ` - ${tax.gt_tax_desc}` : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldDescription>Optional tax reference for this COA account.</FieldDescription>
                    </Field>
                  </div>
                </FieldSet>

                <FieldSet>
                  <FieldLegend>Balance & reporting</FieldLegend>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel>Saldo Normal *</FieldLabel>
                      <Select
                        value={String(values.ad_saldo_normal ?? "D")}
                        onValueChange={(value) => setField("ad_saldo_normal", value)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select saldo normal" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="D">D - Debit</SelectItem>
                          <SelectItem value="C">C - Credit</SelectItem>
                        </SelectContent>
                      </Select>
                      <FieldDescription>Controls the default balance position.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel>Report Group</FieldLabel>
                      <Select
                        value={String(values.ad_grp_rpt ?? "")}
                        onValueChange={(value) => setField("ad_grp_rpt", value)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select report group" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="BS">BS - Balance Sheet</SelectItem>
                          <SelectItem value="IS">IS - Income Statement</SelectItem>
                        </SelectContent>
                      </Select>
                      <FieldDescription>Report statement classification.</FieldDescription>
                    </Field>
                  </div>
                </FieldSet>

                <FieldSet>
                  <FieldLegend>Behavior & control flags</FieldLegend>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel>Manual Entry</FieldLabel>
                      <Select
                        value={String(values.ad_manual_entry ?? "N")}
                        onValueChange={(value) => setField("ad_manual_entry", value)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select manual entry" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Y">Yes</SelectItem>
                          <SelectItem value="N">No</SelectItem>
                        </SelectContent>
                      </Select>
                      <FieldDescription>Allow manual posting to this account.</FieldDescription>
                    </Field>
                    {[
                      ["coa_cct", "Cost Center"],
                      ["coa_dtl", "Status Detail"],
                      ["coa_ea", "Eliminated Account"],
                      ["coa_gli", "GL Interface"],
                      ["coa_manualtxn", "Allow Manual Txn Entry"],
                    ].map(([name, label]) => (
                      <Field key={name}>
                        <FieldLabel>{label}</FieldLabel>
                        <Select value={String(values[name] ?? "N")} onValueChange={(value) => setField(name, value)}>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select Y or N" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Y">Yes</SelectItem>
                            <SelectItem value="N">No</SelectItem>
                          </SelectContent>
                        </Select>
                        <FieldDescription>Y enables the behavior; N disables it.</FieldDescription>
                      </Field>
                    ))}
                  </div>
                </FieldSet>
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
