import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { confirmDelete } from "@/lib/confirm-delete"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/components/ui/toast"
import { downloadExcel, downloadExcelTemplate, type ExcelColumn } from "@/lib/excel"
import {
  createMasterData,
  deleteMasterData,
  exportMasterData,
  listMasterData,
  updateMasterData,
} from "@/lib/master-data"

type Row = { id: string; [key: string]: unknown }
type ProductHierarchyField = {
  name: string
  label: string
  maxLength?: number
  required?: boolean
  type?: "text" | "number" | "select"
}
type ProductHierarchyRelation = {
  fieldName: string
  endpoint: string
  valueKey: string
  labelKey: string
  parentFields?: Array<{ fieldName: string; dataKey: string }>
}

const fields: ProductHierarchyField[] = [
  { name: "pl12_line_code", label: "Line Code", maxLength: 16, required: true, type: "select" },
  { name: "pl12_level2_code", label: "Level 2 Code", maxLength: 16, required: true, type: "select" },
  { name: "pl12_level3_code", label: "Level 3 Code", maxLength: 16, required: true, type: "select" },
  { name: "pl12_level4_code", label: "Level 4 Code", maxLength: 16, required: true, type: "select" },
  { name: "pl12_level5_code", label: "Level 5 Code", maxLength: 16, required: true, type: "select" },
  { name: "pl12_level6_code", label: "Level 6 Code", maxLength: 16, required: true, type: "select" },
  { name: "pl12_level7_code", label: "Level 7 Code", maxLength: 16, required: true, type: "select" },
  { name: "pl12_level8_code", label: "Level 8 Code", maxLength: 16, required: true, type: "select" },
  { name: "pl12_level9_code", label: "Level 9 Code", maxLength: 16, required: true, type: "select" },
  { name: "pl12_level10_code", label: "Level 10 Code", maxLength: 16, required: true, type: "select" },
  { name: "pl12_level11_code", label: "Level 11 Code", maxLength: 16, required: true, type: "select" },
  { name: "pl12_level12_code", label: "Level 12 Code", maxLength: 16, required: true },
  { name: "pl12_desc", label: "Description", maxLength: 255 },
  { name: "pl12_long_desc", label: "Long Description", maxLength: 255 },
  { name: "pl12_competitor", label: "Competitor", maxLength: 255 },
]

const relations: ProductHierarchyRelation[] = [
  {
    fieldName: "pl12_line_code",
    endpoint: "product-hierarchy-level1",
    valueKey: "pl_prd_line_code",
    labelKey: "pl_prd_line_desc",
  },
  {
    fieldName: "pl12_level2_code",
    endpoint: "product-hierarchy-level2",
    valueKey: "pl2_level2_code",
    labelKey: "pl2_long_desc",
    parentFields: [{ fieldName: "pl12_line_code", dataKey: "pl2_line_code" }],
  },
  {
    fieldName: "pl12_level3_code",
    endpoint: "product-hierarchy-level3",
    valueKey: "pl3_level3_code",
    labelKey: "pl3_long_desc",
    parentFields: [
      { fieldName: "pl12_line_code", dataKey: "pl3_line_code" },
      { fieldName: "pl12_level2_code", dataKey: "pl3_level2_code" },
    ],
  },
  {
    fieldName: "pl12_level4_code",
    endpoint: "product-hierarchy-level4",
    valueKey: "pl4_level4_code",
    labelKey: "pl4_long_desc",
    parentFields: [
      { fieldName: "pl12_line_code", dataKey: "pl4_line_code" },
      { fieldName: "pl12_level2_code", dataKey: "pl4_level2_code" },
      { fieldName: "pl12_level3_code", dataKey: "pl4_level3_code" },
    ],
  },
  {
    fieldName: "pl12_level5_code",
    endpoint: "product-hierarchy-level5",
    valueKey: "pl5_level5_code",
    labelKey: "pl5_long_desc",
    parentFields: [
      { fieldName: "pl12_line_code", dataKey: "pl5_line_code" },
      { fieldName: "pl12_level2_code", dataKey: "pl5_level2_code" },
      { fieldName: "pl12_level3_code", dataKey: "pl5_level3_code" },
      { fieldName: "pl12_level4_code", dataKey: "pl5_level4_code" },
    ],
  },
  {
    fieldName: "pl12_level6_code",
    endpoint: "product-hierarchy-level6",
    valueKey: "pl6_level6_code",
    labelKey: "pl6_long_desc",
    parentFields: [
      { fieldName: "pl12_line_code", dataKey: "pl6_line_code" },
      { fieldName: "pl12_level2_code", dataKey: "pl6_level2_code" },
      { fieldName: "pl12_level3_code", dataKey: "pl6_level3_code" },
      { fieldName: "pl12_level4_code", dataKey: "pl6_level4_code" },
      { fieldName: "pl12_level5_code", dataKey: "pl6_level5_code" },
    ],
  },
  {
    fieldName: "pl12_level7_code",
    endpoint: "product-hierarchy-level7",
    valueKey: "pl7_level7_code",
    labelKey: "pl7_long_desc",
    parentFields: [
      { fieldName: "pl12_line_code", dataKey: "pl7_line_code" },
      { fieldName: "pl12_level2_code", dataKey: "pl7_level2_code" },
      { fieldName: "pl12_level3_code", dataKey: "pl7_level3_code" },
      { fieldName: "pl12_level4_code", dataKey: "pl7_level4_code" },
      { fieldName: "pl12_level5_code", dataKey: "pl7_level5_code" },
      { fieldName: "pl12_level6_code", dataKey: "pl7_level6_code" },
    ],
  },
  {
    fieldName: "pl12_level8_code",
    endpoint: "product-hierarchy-level8",
    valueKey: "pl8_level8_code",
    labelKey: "pl8_long_desc",
    parentFields: [
      { fieldName: "pl12_line_code", dataKey: "pl8_line_code" },
      { fieldName: "pl12_level2_code", dataKey: "pl8_level2_code" },
      { fieldName: "pl12_level3_code", dataKey: "pl8_level3_code" },
      { fieldName: "pl12_level4_code", dataKey: "pl8_level4_code" },
      { fieldName: "pl12_level5_code", dataKey: "pl8_level5_code" },
      { fieldName: "pl12_level6_code", dataKey: "pl8_level6_code" },
      { fieldName: "pl12_level7_code", dataKey: "pl8_level7_code" },
    ],
  },
  {
    fieldName: "pl12_level9_code",
    endpoint: "product-hierarchy-level9",
    valueKey: "pl9_level9_code",
    labelKey: "pl9_long_desc",
    parentFields: [
      { fieldName: "pl12_line_code", dataKey: "pl9_line_code" },
      { fieldName: "pl12_level2_code", dataKey: "pl9_level2_code" },
      { fieldName: "pl12_level3_code", dataKey: "pl9_level3_code" },
      { fieldName: "pl12_level4_code", dataKey: "pl9_level4_code" },
      { fieldName: "pl12_level5_code", dataKey: "pl9_level5_code" },
      { fieldName: "pl12_level6_code", dataKey: "pl9_level6_code" },
      { fieldName: "pl12_level7_code", dataKey: "pl9_level7_code" },
      { fieldName: "pl12_level8_code", dataKey: "pl9_level8_code" },
    ],
  },
  {
    fieldName: "pl12_level10_code",
    endpoint: "product-hierarchy-level10",
    valueKey: "pl10_level10_code",
    labelKey: "pl10_long_desc",
    parentFields: [
      { fieldName: "pl12_line_code", dataKey: "pl10_line_code" },
      { fieldName: "pl12_level2_code", dataKey: "pl10_level2_code" },
      { fieldName: "pl12_level3_code", dataKey: "pl10_level3_code" },
      { fieldName: "pl12_level4_code", dataKey: "pl10_level4_code" },
      { fieldName: "pl12_level5_code", dataKey: "pl10_level5_code" },
      { fieldName: "pl12_level6_code", dataKey: "pl10_level6_code" },
      { fieldName: "pl12_level7_code", dataKey: "pl10_level7_code" },
      { fieldName: "pl12_level8_code", dataKey: "pl10_level8_code" },
      { fieldName: "pl12_level9_code", dataKey: "pl10_level9_code" },
    ],
  },
  {
    fieldName: "pl12_level11_code",
    endpoint: "product-hierarchy-level11",
    valueKey: "pl11_level11_code",
    labelKey: "pl11_long_desc",
    parentFields: [
      { fieldName: "pl12_line_code", dataKey: "pl11_line_code" },
      { fieldName: "pl12_level2_code", dataKey: "pl11_level2_code" },
      { fieldName: "pl12_level3_code", dataKey: "pl11_level3_code" },
      { fieldName: "pl12_level4_code", dataKey: "pl11_level4_code" },
      { fieldName: "pl12_level5_code", dataKey: "pl11_level5_code" },
      { fieldName: "pl12_level6_code", dataKey: "pl11_level6_code" },
      { fieldName: "pl12_level7_code", dataKey: "pl11_level7_code" },
      { fieldName: "pl12_level8_code", dataKey: "pl11_level8_code" },
      { fieldName: "pl12_level9_code", dataKey: "pl11_level9_code" },
      { fieldName: "pl12_level10_code", dataKey: "pl11_level10_code" },
    ],
  },
]

const excelColumns: ExcelColumn[] = fields.map((field) => ({ key: field.name, header: field.name }))

export function ProductHierarchyLevel12Page() {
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
  const [relationRows, setRelationRows] = useState<Record<string, Record<string, unknown>[]>>({})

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
      const result = await listMasterData<Row>("product-hierarchy-level12", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load hierarchy data",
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
    if (relations.length === 0) return
    const endpoints = [...new Set(relations.map((relation) => relation.endpoint))]
    const timeout = window.setTimeout(() => {
      void Promise.all(
        endpoints.map(async (relationEndpoint) => {
          const result = await listMasterData<Record<string, unknown>>(
            relationEndpoint,
            new URLSearchParams({ per_page: "100" }),
          )
          return [relationEndpoint, result.data] as const
        }),
      )
        .then((entries) => setRelationRows(Object.fromEntries(entries)))
        .catch((cause) =>
          toast.add({
            title: "Could not load hierarchy relations",
            description: cause instanceof Error ? cause.message : "Please try again.",
            type: "error",
          }),
        )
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
      if (!(await confirmDelete("Delete this hierarchy record?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("product-hierarchy-level12", record.id)
        toast.add({ title: "Hierarchy record deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete hierarchy record",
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
      columnHelper.accessor((row) => row["pl12_level12_code"], {
        id: "code",
        header: "Code",
        cell: (info) => <span className="font-medium">{String(info.getValue() ?? "-")}</span>,
      }),
      columnHelper.accessor((row) => row["pl12_desc"], { id: "desc", header: "Description" }),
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
      if (editing) await updateMasterData("product-hierarchy-level12", editing.id, values)
      else await createMasterData("product-hierarchy-level12", values)
      toast.add({ title: editing ? "Hierarchy record updated" : "Hierarchy record created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save hierarchy record",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    const result = await exportMasterData<Record<string, unknown>>("product-hierarchy-level12")
    await downloadExcel(result.data, excelColumns, "product-hierarchy-level12.xlsx")
  }

  function setField(name: string, value: unknown) {
    setValues((current) => {
      const next = { ...current, [name]: value }
      const pending = [name]
      const cleared = new Set<string>()
      while (pending.length > 0) {
        const parentName = pending.shift()
        if (!parentName) continue
        for (const relation of relations) {
          if (relation.parentFields?.some((parent) => parent.fieldName === parentName)) {
            if (!cleared.has(relation.fieldName)) {
              delete next[relation.fieldName]
              cleared.add(relation.fieldName)
              pending.push(relation.fieldName)
            }
          }
        }
      }
      return next
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / PRODUCT MASTER / HIERARCHY</p>
          <h1 className="text-2xl font-semibold tracking-tight">Product Hierarchy Level 12</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => void downloadExcelTemplate(excelColumns, "product-hierarchy-level12.xlsx")}
          >
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog
            endpoint="product-hierarchy-level12"
            title="Product Hierarchy Level 12"
            onImported={load}
          />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add record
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
            placeholder="Search hierarchy..."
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
            <DrawerTitle>{editing ? "Edit Hierarchy" : "Create Hierarchy"}</DrawerTitle>
            <DrawerDescription>Enter hierarchy fields below.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {fields.map((field) => {
                  const relation = relations.find((item) => item.fieldName === field.name)
                  const options = relation
                    ? (relationRows[relation.endpoint] ?? []).filter(
                        (row) =>
                          relation.parentFields?.every(
                            (parent) => String(row[parent.dataKey] ?? "") === String(values[parent.fieldName] ?? ""),
                          ) ?? true,
                      )
                    : []
                  return (
                    <Field key={field.name}>
                      <FieldLabel htmlFor={field.name}>
                        {field.label}
                        {field.required ? " *" : ""}
                      </FieldLabel>
                      {field.type === "select" && relation ? (
                        <Select
                          value={String(values[field.name] ?? "")}
                          onValueChange={(value) => setField(field.name, value)}
                          disabled={relation.parentFields?.some((parent) => !values[parent.fieldName])}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder={`Select ${field.label.toLowerCase()}`} />
                          </SelectTrigger>
                          <SelectContent>
                            {options.map((row) => {
                              const value = String(row[relation.valueKey] ?? "")
                              return (
                                <SelectItem key={value} value={value}>
                                  {String(row[relation.labelKey] ?? value)}
                                </SelectItem>
                              )
                            })}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Input
                          id={field.name}
                          type={field.type === "number" ? "number" : "text"}
                          value={String(values[field.name] ?? "")}
                          onChange={(event) => setField(field.name, event.target.value)}
                          maxLength={field.maxLength}
                          required={field.required}
                        />
                      )}
                      <FieldDescription>
                        {field.maxLength ? `Maximum ${field.maxLength} characters.` : ""}
                      </FieldDescription>
                    </Field>
                  )
                })}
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
