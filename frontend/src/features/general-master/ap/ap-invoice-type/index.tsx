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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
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
  ait_type: string
  ait_invoice_type: string
  ait_description: string | null
  ait_interface_to_gl: string | null
}
type APType = { aty_type: string; aty_description: string | null }
type MasterCOA = {
  ad_major1: string
  ad_major2: string
  ad_minor: string
  ad_analisys: string
  ad_description: string | null
}

const excelColumns: ExcelColumn[] = [
  { key: "ait_type", header: "ait_type" },
  { key: "ait_invoice_type", header: "ait_invoice_type" },
  { key: "ait_description", header: "ait_description" },
  { key: "ait_interface_to_gl", header: "ait_interface_to_gl" },
]

const accountSections = [
  { key: "ap", title: "AP Account", prefix: "ait_ap_acc", lineField: "ait_ap_acc_line_type" },
  { key: "dist", title: "Distribution Account", prefix: "ait_dist_acc", lineField: "ait_dist_acc_line_type" },
  { key: "ppn", title: "PPN Account", prefix: "ait_ppn_acc", lineField: "ait_ap_ppn_acc_line_type" },
  { key: "disc", title: "Discount Account", prefix: "ait_disc_acc", lineField: "ait_ap_disc_acc_line_type" },
  { key: "oth-ppn", title: "Other PPN Account", prefix: "ait_oth_ppn_acc", lineField: "ait_ap_oth_ppn_acc_line_type" },
  { key: "var", title: "Variance Account", prefix: "ait_var_acc" },
]

export function APInvoiceTypePage() {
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
  const [apTypes, setAPTypes] = useState<APType[]>([])
  const [coaAccounts, setCOAAccounts] = useState<MasterCOA[]>([])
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
      const result = await listMasterData<Row>("ap-invoice-types", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load AP invoice types",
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
        listMasterData<APType>("ap-types", new URLSearchParams({ per_page: "100" })),
        listMasterData<MasterCOA>("gl-master-coa", new URLSearchParams({ per_page: "100" })),
      ])
        .then(([types, coa]) => {
          setAPTypes(types.data)
          setCOAAccounts(coa.data)
        })
        .catch(() => toast.add({ title: "Could not load AP invoice references", type: "error" }))
    }, 0)
    return () => window.clearTimeout(timeout)
  }, [])

  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(
      record
        ? { ...record }
        : {
            ait_interface_to_gl: "N",
            ait_edit_header_allowed: "Y",
            ait_edit_detail_allowed: "Y",
            ait_manual_entry_allow: "N",
            ait_allow_receipt_greater: "N",
            ait_allow_receipt_less: "N",
          },
    )
    setDrawerOpen(true)
  }, [])

  const removeRecord = useCallback(
    async (record: Row) => {
      if (!(await confirmDelete("Delete AP invoice type?", `${record.ait_invoice_type} will be permanently deleted.`)))
        return
      try {
        await deleteMasterData("ap-invoice-types", record.id)
        toast.add({ title: "AP invoice type deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete AP invoice type",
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
      columnHelper.accessor("ait_type", {
        header: "AP Type",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("ait_invoice_type", { header: "Invoice Type" }),
      columnHelper.accessor("ait_description", { header: "Description" }),
      columnHelper.accessor("ait_interface_to_gl", { header: "Interface GL" }),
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
      if (editing) await updateMasterData("ap-invoice-types", editing.id, values)
      else await createMasterData("ap-invoice-types", values)
      toast.add({ title: editing ? "AP invoice type updated" : "AP invoice type created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save AP invoice type",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("ap-invoice-types")
      await downloadExcel(result.data, excelColumns, "ap-invoice-types.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export AP invoice types",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / AP MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">AP Invoice Type</h1>
          <p className="text-sm text-muted-foreground">Configure AP invoice behavior and account mappings.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "ap-invoice-types.xlsx")}>
            <FileDownIcon />
            Template
          </Button>
          <ImportExcelDialog endpoint="ap-invoice-types" title="AP Invoice Types" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon />
            Add AP invoice type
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
            placeholder="Search AP invoice types..."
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
            <DrawerTitle>{editing ? "Edit AP Invoice Type" : "Create AP Invoice Type"}</DrawerTitle>
            <DrawerDescription>Configure invoice behavior and account mappings.</DrawerDescription>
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
                      <FieldLabel>AP Type *</FieldLabel>
                      <OptionCombobox
                        value={String(values.ait_type ?? "")}
                        options={apTypes.map((type) => ({
                          value: type.aty_type,
                          label: type.aty_description ? `${type.aty_type} - ${type.aty_description}` : type.aty_type,
                        }))}
                        placeholder="Select AP type"
                        onChange={(value) => setField("ait_type", value)}
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="ait_invoice_type">Invoice Type *</FieldLabel>
                      <Input
                        id="ait_invoice_type"
                        value={String(values.ait_invoice_type ?? "")}
                        onChange={(event) => setField("ait_invoice_type", event.target.value)}
                        maxLength={5}
                        required
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="ait_description">Description</FieldLabel>
                      <Input
                        id="ait_description"
                        value={String(values.ait_description ?? "")}
                        onChange={(event) => setField("ait_description", event.target.value)}
                        maxLength={50}
                      />
                    </Field>
                  </FieldGroup>
                </section>

                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Behavior and controls</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <YnSwitch
                      label="Interface to GL"
                      value={values.ait_interface_to_gl}
                      onChange={(value) => setField("ait_interface_to_gl", value)}
                    />
                    <YnSwitch
                      label="Edit Header Allowed"
                      value={values.ait_edit_header_allowed}
                      onChange={(value) => setField("ait_edit_header_allowed", value)}
                    />
                    <YnSwitch
                      label="Edit Detail Allowed"
                      value={values.ait_edit_detail_allowed}
                      onChange={(value) => setField("ait_edit_detail_allowed", value)}
                    />
                    <YnSwitch
                      label="Manual Entry Allowed"
                      value={values.ait_manual_entry_allow}
                      onChange={(value) => setField("ait_manual_entry_allow", value)}
                    />
                    <YnSwitch
                      label="Allow Receipt Greater"
                      value={values.ait_allow_receipt_greater}
                      onChange={(value) => setField("ait_allow_receipt_greater", value)}
                    />
                    <YnSwitch
                      label="Allow Receipt Less"
                      value={values.ait_allow_receipt_less}
                      onChange={(value) => setField("ait_allow_receipt_less", value)}
                    />
                  </FieldGroup>
                </section>

                {accountSections.map((section) => {
                  const bundleValue = [
                    values[`${section.prefix}_major1`],
                    values[`${section.prefix}_major2`],
                    values[`${section.prefix}_minor`],
                    values[`${section.prefix}_analisys`],
                  ]
                    .filter(Boolean)
                    .join("-")
                  return (
                    <section key={section.key} className="flex flex-col gap-4">
                      <div className="flex items-center gap-3">
                        <h3 className="text-sm font-semibold">{section.title}</h3>
                        <div className="h-px flex-1 bg-border" />
                      </div>
                      <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Field>
                          <FieldLabel>Chart of Account</FieldLabel>
                          <OptionCombobox
                            value={bundleValue}
                            options={coaAccounts.map((account) => {
                              const code = [
                                account.ad_major1,
                                account.ad_major2,
                                account.ad_minor,
                                account.ad_analisys,
                              ].join("-")
                              return {
                                value: code,
                                label: account.ad_description ? `${code} - ${account.ad_description}` : code,
                              }
                            })}
                            placeholder="Select Chart of Account"
                            onChange={(code) => {
                              const account = coaAccounts.find(
                                (item) =>
                                  [item.ad_major1, item.ad_major2, item.ad_minor, item.ad_analisys].join("-") === code,
                              )
                              if (account)
                                setValues((current) => ({
                                  ...current,
                                  [`${section.prefix}_major1`]: account.ad_major1,
                                  [`${section.prefix}_major2`]: account.ad_major2,
                                  [`${section.prefix}_minor`]: account.ad_minor,
                                  [`${section.prefix}_analisys`]: account.ad_analisys,
                                }))
                            }}
                          />
                        </Field>
                        {section.lineField ? (
                          <DcSwitch
                            label="Line Type"
                            value={values[section.lineField]}
                            onChange={(value) => setField(section.lineField!, value)}
                          />
                        ) : null}
                      </FieldGroup>
                    </section>
                  )
                })}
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
