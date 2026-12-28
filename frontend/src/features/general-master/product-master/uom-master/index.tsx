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
  pmc_uom_code: string
  pmc_uom_description: string | null
  pmc_remarks: string | null
  pmc_unit_code: string | null
}

type UnitTax = {
  gmut_unit_code: string
  gmut_unit_desc: string | null
}

const excelColumns: ExcelColumn[] = [
  { key: "pmc_uom_code", header: "pmc_uom_code" },
  { key: "pmc_uom_description", header: "pmc_uom_description" },
  { key: "pmc_remarks", header: "pmc_remarks" },
  { key: "pmc_unit_code", header: "pmc_unit_code" },
]

export function UOMMasterPage() {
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
  const [unitTaxes, setUnitTaxes] = useState<UnitTax[]>([])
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
      const result = await listMasterData<Row>("uom-masters", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load UOM masters",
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
      void listMasterData<UnitTax>("master-unit-taxes", new URLSearchParams({ per_page: "100" }))
        .then((result) => setUnitTaxes(result.data))
        .catch(() => setUnitTaxes([]))
    }, 0)
    return () => window.clearTimeout(timeout)
  }, [])

  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : {})
    setDrawerOpen(true)
  }, [])

  const removeRecord = useCallback(
    async (record: Row) => {
      if (
        !(await confirmDelete(
          "Delete UOM master?",
          `${record.pmc_uom_code} will be permanently deleted. This action cannot be undone.`,
        ))
      )
        return
      try {
        await deleteMasterData("uom-masters", record.id)
        toast.add({ title: "UOM master deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete UOM master",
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
      columnHelper.accessor("pmc_uom_code", {
        header: "UOM Code",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("pmc_uom_description", { header: "Description" }),
      columnHelper.accessor("pmc_remarks", { header: "Remarks" }),
      columnHelper.accessor("pmc_unit_code", { header: "Unit Code" }),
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
      if (editing) await updateMasterData("uom-masters", editing.id, values)
      else await createMasterData("uom-masters", values)
      toast.add({ title: editing ? "UOM master updated" : "UOM master created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save UOM master",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("uom-masters")
      await downloadExcel(result.data, excelColumns, "uom-masters.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export UOM masters",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / PRODUCT MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">UOM Master</h1>
          <p className="text-sm text-muted-foreground">Manage unit-of-measure codes and unit tax relations.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "uom-masters.xlsx")}>
            <FileDownIcon />
            Template
          </Button>
          <ImportExcelDialog endpoint="uom-masters" title="UOM Masters" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon />
            Add UOM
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
            placeholder="Search UOM masters..."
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
            <DrawerTitle>{editing ? "Edit UOM Master" : "Create UOM Master"}</DrawerTitle>
            <DrawerDescription>Configure UOM identity, remarks, and unit tax relation.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="pmc_uom_code">UOM Code *</FieldLabel>
                  <Input
                    id="pmc_uom_code"
                    value={String(values.pmc_uom_code ?? "")}
                    onChange={(event) => setField("pmc_uom_code", event.target.value)}
                    maxLength={6}
                    required
                  />
                  <FieldDescription>Unique code. Maximum 6 characters.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="pmc_uom_description">UOM Description</FieldLabel>
                  <Input
                    id="pmc_uom_description"
                    value={String(values.pmc_uom_description ?? "")}
                    onChange={(event) => setField("pmc_uom_description", event.target.value)}
                    maxLength={40}
                  />
                  <FieldDescription>Maximum 40 characters.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="pmc_remarks">Remarks</FieldLabel>
                  <Input
                    id="pmc_remarks"
                    value={String(values.pmc_remarks ?? "")}
                    onChange={(event) => setField("pmc_remarks", event.target.value)}
                    maxLength={30}
                  />
                  <FieldDescription>Maximum 30 characters.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel>Unit Code</FieldLabel>
                  <OptionCombobox
                    value={String(values.pmc_unit_code ?? "")}
                    options={unitTaxes.map((unit) => ({
                      value: unit.gmut_unit_code,
                      label: unit.gmut_unit_desc
                        ? `${unit.gmut_unit_code} - ${unit.gmut_unit_desc}`
                        : unit.gmut_unit_code,
                    }))}
                    placeholder="Select unit code"
                    onChange={(value) => setField("pmc_unit_code", value)}
                  />
                  <FieldDescription>Linked to Master Unit Tax.</FieldDescription>
                </Field>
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
