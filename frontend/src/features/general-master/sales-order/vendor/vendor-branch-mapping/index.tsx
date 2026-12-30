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
  gvb_regioncode: string
  gvb_entitycode: string
  gvb_branchcode: string
  gvb_vendor_code1: string
  gvb_vendor_code2: string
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
  "gvb_regioncode",
  "gvb_entitycode",
  "gvb_branchcode",
  "gvb_vendor_code1",
  "gvb_vendor_code2",
].map((key) => ({ key, header: key }))

const toOption = (value: string, desc: string | null) => ({ value, label: desc ? `${value} - ${desc}` : value })

export function VendorBranchMappingPage() {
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
  const region = String(values.gvb_regioncode ?? "")
  const entity = String(values.gvb_entitycode ?? "")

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
      const result = await listMasterData<Row>("vendor-branch-mappings", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load vendor mapping",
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
        const response = await fetch(`/api/vendor-branch-mappings/options?${new URLSearchParams({ region, entity })}`, {
          headers: { Accept: "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          signal: controller.signal,
        })
        const data = await response.json()
        if (!response.ok) throw new Error(data.message ?? "Please try again.")
        setOptions(data)
      } catch (cause) {
        if (controller.signal.aborted) return
        toast.add({
          title: "Could not load vendor mapping options",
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
          "Delete vendor mapping?",
          `Mapping of vendor ${record.gvb_vendor_code1} to branch ${record.gvb_branchcode} will be permanently deleted. This action cannot be undone.`,
        ))
      )
        return
      try {
        await deleteMasterData("vendor-branch-mappings", record.id)
        toast.add({ title: "Vendor mapping deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete vendor mapping",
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
      columnHelper.accessor("gvb_regioncode", { header: "Region" }),
      columnHelper.accessor("gvb_entitycode", { header: "Entity" }),
      columnHelper.accessor("gvb_branchcode", {
        header: "Branch",
        cell: ({ row }) => toOption(row.original.gvb_branchcode, row.original.branch_desc).label,
      }),
      columnHelper.accessor("gvb_vendor_code1", {
        header: "Vendor",
        cell: ({ row }) => (
          <span className="font-medium">{toOption(row.original.gvb_vendor_code1, row.original.vendor_name).label}</span>
        ),
      }),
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
    if (!(values.gvb_regioncode && values.gvb_entitycode && values.gvb_branchcode && values.gvb_vendor_code1)) {
      toast.add({ title: "Select region, entity, branch, and vendor", type: "warning" })
      return
    }
    setSaving(true)
    try {
      if (editing) await updateMasterData("vendor-branch-mappings", editing.id, values)
      else await createMasterData("vendor-branch-mappings", values)
      toast.add({ title: editing ? "Vendor mapping updated" : "Vendor mapping created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save vendor mapping",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("vendor-branch-mappings")
      await downloadExcel(result.data, excelColumns, "vendor-branch-mappings.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export vendor mapping",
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
        setValues((current) => ({ ...current, gvb_regioncode: value, gvb_entitycode: "", gvb_branchcode: "" })),
    },
    {
      label: "Entity",
      value: entity,
      options: options.entities.map((item) => toOption(item.ge_entity_id, item.ge_entity_desc)),
      onChange: (value: string) => setValues((current) => ({ ...current, gvb_entitycode: value, gvb_branchcode: "" })),
      disabled: !region,
    },
    {
      label: "Branch",
      value: String(values.gvb_branchcode ?? ""),
      options: options.branches.map((item) => toOption(item.br_branch_id, item.br_branch_desc)),
      onChange: (value: string) => setField("gvb_branchcode", value),
      disabled: !entity,
    },
    {
      label: "Vendor",
      value: String(values.gvb_vendor_code1 ?? ""),
      options: options.vendors.map((item) => toOption(item.gvm_vendor_code1, item.gvm_vendor_name)),
      onChange: (value: string) => {
        const vendor = options.vendors.find((item) => item.gvm_vendor_code1 === value)
        setValues((current) => ({
          ...current,
          gvb_vendor_code1: value,
          gvb_vendor_code2: vendor?.gvm_vendor_code2 ?? "",
        }))
      },
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SALES ORDER / VENDOR</p>
          <h1 className="text-2xl font-semibold tracking-tight">Vendor Mapping To Branch</h1>
          <p className="text-sm text-muted-foreground">Manage which vendors serve each branch.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => void downloadExcelTemplate(excelColumns, "vendor-branch-mappings.xlsx")}
          >
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="vendor-branch-mappings" title="Vendor Mapping" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add mapping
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
            placeholder="Search vendor mapping..."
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
            <DrawerTitle>{editing ? "Edit Vendor Mapping" : "Create Vendor Mapping"}</DrawerTitle>
            <DrawerDescription>Select the branch and vendor.</DrawerDescription>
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
                      disabled={field.disabled}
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
