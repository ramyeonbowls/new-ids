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

type Row = {
  id: string
  rc_area_id: string
  rc_wilayah_id: string
  rc_rayon_id: string
  rc_rayon_desc: string | null
  rc_rayon_postcode: string | null
}
type DistrictOption = { value: string; label: string }
type BeatOption = { value1: string; value2: string; label: string }
const excelColumns: ExcelColumn[] = [
  { key: "rc_area_id", header: "rc_area_id" },
  { key: "rc_wilayah_id", header: "rc_wilayah_id" },
  { key: "rc_rayon_id", header: "rc_rayon_id" },
  { key: "rc_rayon_desc", header: "rc_rayon_desc" },
  { key: "rc_rayon_postcode", header: "rc_rayon_postcode" },
]

export function CustomerSubBeatPage() {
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
  const [districtOptions, setDistrictOptions] = useState<DistrictOption[]>([])
  const [beatOptions, setBeatOptions] = useState<BeatOption[]>([])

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
      const result = await listMasterData<Row>("customer-sub-beats", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load sub-beats",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, sorting, search])

  const loadOptions = useCallback(async () => {
    try {
      const [districtResult, beatResult] = await Promise.all([
        listMasterData<{ ac_area_id: string; ac_area_desc: string | null }>(
          "customer-districts",
          new URLSearchParams({ page: "1", per_page: "100" }),
        ),
        listMasterData<{ wc_area_id: string; wc_wilayah_id: string; wc_wilayah_desc: string | null }>(
          "customer-beats",
          new URLSearchParams({ page: "1", per_page: "100" }),
        ),
      ])
      setDistrictOptions(
        districtResult.data.map((item) => ({
          value: item.ac_area_id,
          label: item.ac_area_desc ? `${item.ac_area_id} - ${item.ac_area_desc}` : item.ac_area_id,
        })),
      )
      setBeatOptions(
        beatResult.data.map((item) => ({
          value1: item.wc_area_id,
          value2: item.wc_wilayah_id,
          label: item.wc_wilayah_desc
            ? `${item.wc_area_id} / ${item.wc_wilayah_id} - ${item.wc_wilayah_desc}`
            : `${item.wc_area_id} / ${item.wc_wilayah_id}`,
        })),
      )
    } catch (cause) {
      toast.add({
        title: "Could not load beat relations",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }, [])

  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 0)
    return () => window.clearTimeout(timeout)
  }, [load])
  useEffect(() => {
    const timeout = window.setTimeout(() => void loadOptions(), 0)
    return () => window.clearTimeout(timeout)
  }, [loadOptions])

  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : {})
    setDrawerOpen(true)
  }, [])
  const removeRecord = useCallback(
    async (record: Row) => {
      if (!(await confirmDelete("Delete this sub-beat?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("customer-sub-beats", record.id)
        toast.add({ title: "Sub-beat deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete sub-beat",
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
      columnHelper.accessor("rc_area_id", { header: "District" }),
      columnHelper.accessor("rc_wilayah_id", { header: "Beat" }),
      columnHelper.accessor("rc_rayon_id", {
        header: "Sub-Beat",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("rc_rayon_desc", { header: "Description" }),
      columnHelper.accessor("rc_rayon_postcode", { header: "Postcode" }),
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
      if (editing) await updateMasterData("customer-sub-beats", editing.id, values)
      else await createMasterData("customer-sub-beats", values)
      toast.add({ title: editing ? "Sub-beat updated" : "Sub-beat created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save sub-beat",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("customer-sub-beats")
      await downloadExcel(result.data, excelColumns, "customer-sub-beats.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export sub-beats",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  function setField(name: string, value: unknown) {
    setValues((current) => ({ ...current, [name]: value }))
  }
  function setBeat(value: string | null) {
    if (!value) return
    const option = beatOptions.find((item) => `${item.value1}/${item.value2}` === value)
    if (option) setValues((current) => ({ ...current, rc_area_id: option.value1, rc_wilayah_id: option.value2 }))
  }
  const beatValue = values.rc_area_id && values.rc_wilayah_id ? `${values.rc_area_id}/${values.rc_wilayah_id}` : ""

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SALES ORDER / CUSTOMER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Customer Sub-Beat</h1>
          <p className="text-sm text-muted-foreground">Manage sub-beats by district and beat.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "customer-sub-beats.xlsx")}>
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="customer-sub-beats" title="Customer Sub-Beats" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add sub-beat
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                setPagination((current) => ({ ...current, pageIndex: 0 }))
                setSearch(searchDraft)
              }
            }}
            placeholder="Search sub-beats..."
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
            <DrawerTitle>{editing ? "Edit Customer Sub-Beat" : "Create Customer Sub-Beat"}</DrawerTitle>
            <DrawerDescription>Enter district, beat, and sub-beat fields.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel>District *</FieldLabel>
                  <Select
                    value={String(values.rc_area_id ?? "")}
                    onValueChange={(value) => setField("rc_area_id", value)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select district" />
                    </SelectTrigger>
                    <SelectContent>
                      {districtOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>District relation.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel>Beat *</FieldLabel>
                  <Select value={beatValue} onValueChange={setBeat}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select beat" />
                    </SelectTrigger>
                    <SelectContent>
                      {beatOptions.map((option) => (
                        <SelectItem
                          key={`${option.value1}/${option.value2}`}
                          value={`${option.value1}/${option.value2}`}
                        >
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>Beat relation within district.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="rc_rayon_id">Sub-Beat ID *</FieldLabel>
                  <Input
                    id="rc_rayon_id"
                    value={String(values.rc_rayon_id ?? "")}
                    onChange={(event) => setField("rc_rayon_id", event.target.value)}
                    maxLength={255}
                    required
                  />
                  <FieldDescription>Unique sub-beat identifier.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="rc_rayon_desc">Description</FieldLabel>
                  <Input
                    id="rc_rayon_desc"
                    value={String(values.rc_rayon_desc ?? "")}
                    onChange={(event) => setField("rc_rayon_desc", event.target.value)}
                    maxLength={255}
                  />
                  <FieldDescription>Sub-beat description.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="rc_rayon_postcode">Postcode</FieldLabel>
                  <Input
                    id="rc_rayon_postcode"
                    value={String(values.rc_rayon_postcode ?? "")}
                    onChange={(event) => setField("rc_rayon_postcode", event.target.value)}
                    maxLength={10}
                  />
                  <FieldDescription>Sub-beat postcode.</FieldDescription>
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
