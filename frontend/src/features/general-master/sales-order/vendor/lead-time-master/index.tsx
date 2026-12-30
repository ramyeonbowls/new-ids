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
  ltm_region: string
  ltm_entity: string
  ltm_branch: string
  ltm_vendor_code1: string
  ltm_vendor_code2: string
  ltm_leadtime1: number | null
  ltm_leadtime2: number | null
  ltm_exp_pr_doc: number | null
  branch_desc: string | null
  vendor_name: string | null
}

type Options = {
  regions: { rg_region_code: string; rg_region_desc: string | null }[]
  entities: { ge_entity_id: string; ge_entity_desc: string | null }[]
  branches: { br_branch_id: string; br_branch_desc: string | null }[]
  vendors: { gvm_vendor_code1: string; gvm_vendor_code2: string; gvm_vendor_name: string | null }[]
}

const emptyOptions: Options = { regions: [], entities: [], branches: [], vendors: [] }

const excelColumns: ExcelColumn[] = [
  "ltm_region",
  "ltm_entity",
  "ltm_branch",
  "ltm_vendor_code1",
  "ltm_vendor_code2",
  "ltm_leadtime1",
  "ltm_leadtime2",
  "ltm_exp_pr_doc",
].map((key) => ({ key, header: key }))

const numberFields = [
  { name: "ltm_leadtime1", label: "Lead Time 1" },
  { name: "ltm_leadtime2", label: "Lead Time 2" },
  { name: "ltm_exp_pr_doc", label: "Expired PR Dokumen" },
] as const

const toOption = (value: string, desc: string | null) => ({ value, label: desc ? `${value} - ${desc}` : value })

export function LeadTimeMasterPage() {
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
  const [options, setOptions] = useState<Options>(emptyOptions)
  const region = String(values.ltm_region ?? "")
  const entity = String(values.ltm_entity ?? "")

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
      const result = await listMasterData<Row>("lead-time-masters", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load lead time",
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
    if (!drawerOpen) return
    const controller = new AbortController()
    async function loadOptions() {
      try {
        const token = sessionStorage.getItem("ids.auth.token")
        const response = await fetch(`/api/lead-time-masters/options?${new URLSearchParams({ region, entity })}`, {
          headers: { Accept: "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          signal: controller.signal,
        })
        const data = await response.json()
        if (!response.ok) throw new Error(data.message ?? "Please try again.")
        setOptions(data)
      } catch (cause) {
        if (controller.signal.aborted) return
        toast.add({
          title: "Could not load lead time options",
          description: cause instanceof Error ? cause.message : "Please try again.",
          type: "error",
        })
      }
    }
    void loadOptions()
    return () => controller.abort()
  }, [drawerOpen, region, entity])

  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : {})
    setDrawerOpen(true)
  }, [])

  const removeRecord = useCallback(
    async (record: Row) => {
      if (
        !(await confirmDelete(
          "Delete lead time?",
          `Lead time for vendor ${record.ltm_vendor_code1} at branch ${record.ltm_branch} will be permanently deleted. This action cannot be undone.`,
        ))
      )
        return
      try {
        await deleteMasterData("lead-time-masters", record.id)
        toast.add({ title: "Lead time deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete lead time",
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
      columnHelper.accessor("ltm_region", { header: "Region" }),
      columnHelper.accessor("ltm_entity", { header: "Entity" }),
      columnHelper.accessor("ltm_branch", {
        header: "Branch",
        cell: ({ row }) => toOption(row.original.ltm_branch, row.original.branch_desc).label,
      }),
      columnHelper.accessor("ltm_vendor_code1", {
        header: "Vendor",
        cell: ({ row }) => (
          <span className="font-medium">
            {toOption(row.original.ltm_vendor_code1, row.original.vendor_name).label}
          </span>
        ),
      }),
      ...numberFields.map((field) => columnHelper.accessor(field.name, { header: field.label })),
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
    if (!editing && !(values.ltm_region && values.ltm_entity && values.ltm_branch && values.ltm_vendor_code1)) {
      toast.add({ title: "Select region, entity, branch, and vendor", type: "warning" })
      return
    }
    setSaving(true)
    try {
      if (editing) await updateMasterData("lead-time-masters", editing.id, values)
      else await createMasterData("lead-time-masters", values)
      toast.add({ title: editing ? "Lead time updated" : "Lead time created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save lead time",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("lead-time-masters")
      await downloadExcel(result.data, excelColumns, "lead-time-masters.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export lead time",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  function setField(name: string, value: unknown) {
    setValues((current) => ({ ...current, [name]: value }))
  }

  const keyFields = [
    {
      label: "Region",
      value: region,
      options: options.regions.map((item) => toOption(item.rg_region_code, item.rg_region_desc)),
      onChange: (value: string) =>
        setValues((current) => ({ ...current, ltm_region: value, ltm_entity: "", ltm_branch: "" })),
    },
    {
      label: "Entity",
      value: entity,
      options: options.entities.map((item) => toOption(item.ge_entity_id, item.ge_entity_desc)),
      onChange: (value: string) => setValues((current) => ({ ...current, ltm_entity: value, ltm_branch: "" })),
      disabled: !region,
    },
    {
      label: "Branch",
      value: String(values.ltm_branch ?? ""),
      options: options.branches.map((item) => toOption(item.br_branch_id, item.br_branch_desc)),
      onChange: (value: string) => setField("ltm_branch", value),
      disabled: !entity,
    },
    {
      label: "Vendor",
      value: String(values.ltm_vendor_code1 ?? ""),
      options: options.vendors.map((item) => toOption(item.gvm_vendor_code1, item.gvm_vendor_name)),
      onChange: (value: string) => {
        const vendor = options.vendors.find((item) => item.gvm_vendor_code1 === value)
        setValues((current) => ({
          ...current,
          ltm_vendor_code1: value,
          ltm_vendor_code2: vendor?.gvm_vendor_code2 ?? "",
        }))
      },
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SALES ORDER / VENDOR</p>
          <h1 className="text-2xl font-semibold tracking-tight">Lead Time Master</h1>
          <p className="text-sm text-muted-foreground">Manage vendor lead times per branch.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "lead-time-masters.xlsx")}>
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="lead-time-masters" title="Lead Time" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add lead time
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
            placeholder="Search lead time..."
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
            <DrawerTitle>{editing ? "Edit Lead Time" : "Create Lead Time"}</DrawerTitle>
            <DrawerDescription>Enter the branch, vendor, and lead times.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup>
                {keyFields.map((field) => (
                  <Field key={field.label}>
                    <FieldLabel>{field.label} *</FieldLabel>
                    <OptionCombobox
                      value={field.value}
                      options={field.options}
                      placeholder={`Select ${field.label.toLowerCase()}`}
                      onChange={field.onChange}
                      disabled={!!editing || field.disabled}
                    />
                  </Field>
                ))}
                {numberFields.map((field) => (
                  <Field key={field.name}>
                    <FieldLabel htmlFor={field.name}>{field.label} *</FieldLabel>
                    <Input
                      id={field.name}
                      type="number"
                      min={0}
                      step={1}
                      value={String(values[field.name] ?? "")}
                      onChange={(event) => setField(field.name, event.target.value)}
                      required
                    />
                  </Field>
                ))}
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
