import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import { confirmDelete } from "@/lib/confirm-delete"
import { createColumnHelper, type PaginationState, type SortingState } from "@tanstack/react-table"
import { DownloadIcon, EllipsisIcon, FileDownIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react"

import { ServerDataTable } from "@/components/server-data-table"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Field, FieldDescription, FieldLabel, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { DatePicker } from "@/components/ui/date-picker"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import {
  createMasterData,
  deleteMasterData,
  exportMasterData,
  importMasterData,
  listMasterData,
  updateMasterData,
} from "@/lib/master-data"
import { downloadExcel, downloadExcelTemplate, readExcelFile, type ExcelColumn } from "@/lib/excel"
import { toast } from "@/components/ui/toast"
import { ImportExcelDialog } from "@/components/import-excel-dialog"

type EntityRecord = {
  id: string
  ge_region_id: string
  ge_entity_id: string
  ge_entity_desc: string | null
  ge_city: string | null
  ge_presdir: string | null
  [key: string]: unknown
}
type RegionOption = { rg_region_code: string; rg_region_desc: string | null }

const fields: Array<[string, string, string, "text" | "email" | "date" | "textarea" | "flag", number?]> = [
  ["ge_entity_desc", "Entity description", "Entity legal or operating description.", "text", 30],
  ["ge_address_1", "Address line 1", "Primary entity address.", "text", 50],
  ["ge_address_2", "Address line 2", "Additional address line.", "text", 50],
  ["ge_address_3", "Address line 3", "Additional address or district.", "text", 50],
  ["ge_city", "City", "City or municipality.", "text", 50],
  ["ge_postal_code", "Postal code", "Postal code.", "text", 5],
  ["ge_phone", "Phone", "Primary phone number.", "text", 10],
  ["ge_fax", "Fax", "Fax number.", "text", 10],
  ["ge_email", "Email", "Primary entity email.", "email", 30],
  ["ge_ptc1", "Primary contact", "Primary contact person.", "text", 50],
  ["ge_title1", "Primary title", "Primary contact title.", "text", 50],
  ["ge_ptc2", "Secondary contact", "Secondary contact person.", "text", 50],
  ["ge_title2", "Secondary title", "Secondary contact title.", "text", 50],
  ["ge_npwp", "NPWP", "Tax identification number.", "text", 20],
  ["ge_user_defined1", "User field 1", "Custom reporting field 1.", "text", 50],
  ["ge_user_defined2", "User field 2", "Custom reporting field 2.", "text", 50],
  ["ge_user_defined3", "User field 3", "Custom reporting field 3.", "text", 50],
  ["ge_user_defined4", "User field 4", "Custom reporting field 4.", "text", 50],
  ["ge_no_pengukuhan", "Tax confirmation number", "Tax confirmation or PKP number.", "text", 20],
  ["ge_tgl_pengukuhan", "Tax confirmation date", "Date of tax confirmation.", "date"],
  ["ge_tax_invoice_no", "Tax invoice number", "Default tax invoice reference.", "text", 10],
  ["ge_remark", "Remarks", "Additional notes or remarks.", "textarea", 255],
  ["ge_branch_flag", "Branch flag", "Y or N branch classification.", "flag"],
  ["ge_division_flag", "Division flag", "Y or N division classification.", "flag"],
  ["ge_department_flag", "Department flag", "Y or N department classification.", "flag"],
  ["ge_filler_flag", "Filler flag", "Y or N filler classification.", "flag"],
  ["ge_entity_default", "Default entity", "Y for default or N otherwise.", "flag"],
  ["ge_analisys_flag", "Analysis flag", "Y or N analysis classification.", "flag"],
  ["ge_presdir", "President director", "Entity president director name.", "text", 30],
  ["ge_manager_name", "Manager name", "Responsible manager name.", "text", 30],
  ["ge_pin", "PIN", "Entity PIN or external reference.", "text", 25],
  ["ge_lat", "Latitude", "Latitude coordinate.", "text", 24],
  ["ge_lng", "Longitude", "Longitude coordinate.", "text", 25],
]

const excelColumns: ExcelColumn[] = [
  { key: "ge_region_id", header: "ge_region_id" },
  { key: "ge_entity_id", header: "ge_entity_id" },
  ...fields.map(([name]) => ({ key: name, header: name })),
]

export function EntityPage() {
  const [rows, setRows] = useState<EntityRecord[]>([])
  const [regions, setRegions] = useState<RegionOption[]>([])
  const [total, setTotal] = useState(0)
  const [pageCount, setPageCount] = useState(1)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [searchDraft, setSearchDraft] = useState("")
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })
  const [sorting, setSorting] = useState<SortingState>([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<EntityRecord | null>(null)
  const [values, setValues] = useState<Record<string, unknown>>({})
  const [saving, setSaving] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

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
      const result = await listMasterData<EntityRecord>("entities", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load entities",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, sorting, search])

  const loadRegions = useCallback(async () => {
    try {
      const params = new URLSearchParams({ page: "1", per_page: "100", sort: "rg_region_code", direction: "asc" })
      const result = await listMasterData<RegionOption & { id: string }>("regions", params)
      setRegions(
        result.data.map((region) => ({ rg_region_code: region.rg_region_code, rg_region_desc: region.rg_region_desc })),
      )
    } catch (cause) {
      toast.add({
        title: "Could not load region options",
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
    const timeout = window.setTimeout(() => void loadRegions(), 0)
    return () => window.clearTimeout(timeout)
  }, [loadRegions])

  const openDrawer = useCallback((record: EntityRecord | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : { ge_entity_default: "N" })
    setDrawerOpen(true)
  }, [])
  const removeEntity = useCallback(
    async (record: EntityRecord) => {
      if (!(await confirmDelete("Delete this entity?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("entities", record.id)
        toast.add({ title: "Entity deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete entity",
          description: cause instanceof Error ? cause.message : "Please try again.",
          type: "error",
        })
      }
    },
    [load],
  )

  const columnHelper = useMemo(() => createColumnHelper<EntityRecord>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor("ge_region_id", { header: "Region" }),
      columnHelper.accessor("ge_entity_id", {
        header: "Entity ID",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("ge_entity_desc", { header: "Description" }),
      columnHelper.accessor("ge_city", { header: "City" }),
      columnHelper.accessor("ge_presdir", { header: "President Director" }),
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
              <DropdownMenuItem className="text-destructive" onClick={() => void removeEntity(row.original)}>
                <Trash2Icon data-icon="inline-start" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      }),
    ],
    [columnHelper, openDrawer, removeEntity],
  )
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      if (editing) await updateMasterData("entities", editing.id, values)
      else await createMasterData("entities", values)
      toast.add({ title: editing ? "Entity updated" : "Entity created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save entity",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }
  async function importFile(file: File) {
    try {
      const rows = await readExcelFile(file)
      const result = await importMasterData("entities", { rows })
      toast.add({
        title: "Import completed",
        description: `${result.imported} entity/entities imported successfully.`,
        type: "success",
      })
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not import entities",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }
  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("entities")
      await downloadExcel(result.data, excelColumns, "entities.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export entities",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  function setField(name: string, value: unknown) {
    setValues((current) => ({ ...current, [name]: value }))
  }

  function renderFields(names: string[]) {
    return fields
      .filter(([name]) => names.includes(name))
      .map(([name, label, description, type, maxLength]) => {
        const flag = type === "flag"
        return (
          <Field key={name}>
            <FieldLabel htmlFor={name}>{label}</FieldLabel>
            {type === "textarea" ? (
              <Textarea
                id={name}
                value={String(values[name] ?? "")}
                onChange={(event) => setField(name, event.target.value)}
                maxLength={maxLength}
              />
            ) : flag ? (
              <div className="flex h-9 items-center gap-3">
                <Switch
                  checked={String(values[name] ?? "N") === "Y"}
                  onCheckedChange={(checked) => setField(name, checked ? "Y" : "N")}
                />
                <span className="text-sm text-muted-foreground">
                  {String(values[name] ?? "N") === "Y" ? "Yes" : "No"}
                </span>
              </div>
            ) : type === "date" ? (
              <DatePicker
                id={name}
                value={values[name] as string | undefined}
                onChange={(value) => setField(name, value)}
              />
            ) : (
              <Input
                id={name}
                type={type === "email" ? "email" : "text"}
                value={String(values[name] ?? "")}
                onChange={(event) => setField(name, event.target.value)}
                maxLength={maxLength}
              />
            )}
            <FieldDescription>{description}</FieldDescription>
          </Field>
        )
      })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SALES ORGANIZATION</p>
          <h1 className="text-2xl font-semibold tracking-tight">Entity</h1>
          <p className="text-sm text-muted-foreground">Manage entities within sales regions.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.xml,.csv"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) void importFile(file)
            }}
          />
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "entities.xlsx")}>
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="entities" title="Entities" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add entity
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
            placeholder="Search entities..."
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
            <DrawerTitle>{editing ? "Edit Entity" : "Create Entity"}</DrawerTitle>
            <DrawerDescription>
              Configure entity identity, address, tax, contact, and system settings.
            </DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <div className="flex flex-col gap-6">
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Entity identity</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel>Region *</FieldLabel>
                      <Select
                        value={String(values.ge_region_id ?? "")}
                        onValueChange={(value) => setField("ge_region_id", value)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select region" />
                        </SelectTrigger>
                        <SelectContent>
                          {regions.map((region) => (
                            <SelectItem key={region.rg_region_code} value={region.rg_region_code}>
                              {region.rg_region_code} - {region.rg_region_desc ?? "Region"}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldDescription>Choose a region from the Region master.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="ge_entity_id">Entity ID *</FieldLabel>
                      <Input
                        id="ge_entity_id"
                        value={String(values.ge_entity_id ?? "")}
                        onChange={(event) => setField("ge_entity_id", event.target.value)}
                        maxLength={20}
                        required
                      />
                      <FieldDescription>Unique entity ID within the selected region.</FieldDescription>
                    </Field>
                    {renderFields(["ge_entity_desc", "ge_presdir", "ge_manager_name", "ge_pin"])}
                  </FieldGroup>
                </section>
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Address and contact</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {renderFields([
                      "ge_address_1",
                      "ge_address_2",
                      "ge_address_3",
                      "ge_city",
                      "ge_postal_code",
                      "ge_phone",
                      "ge_fax",
                      "ge_email",
                      "ge_ptc1",
                      "ge_title1",
                      "ge_ptc2",
                      "ge_title2",
                      "ge_lat",
                      "ge_lng",
                    ])}
                  </FieldGroup>
                </section>
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Tax and confirmation</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {renderFields([
                      "ge_npwp",
                      "ge_no_pengukuhan",
                      "ge_tgl_pengukuhan",
                      "ge_tax_invoice_no",
                      "ge_remark",
                    ])}
                  </FieldGroup>
                </section>
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">System flags and custom fields</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {renderFields([
                      "ge_branch_flag",
                      "ge_division_flag",
                      "ge_department_flag",
                      "ge_filler_flag",
                      "ge_entity_default",
                      "ge_analisys_flag",
                      "ge_user_defined1",
                      "ge_user_defined2",
                      "ge_user_defined3",
                      "ge_user_defined4",
                    ])}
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
