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

type BranchRecord = {
  id: string
  br_region: string
  br_entity: string
  br_branch_id: string
  br_branch_desc: string | null
  br_city: string | null
  br_active_flag: string | null
  [key: string]: unknown
}
type RegionOption = { rg_region_code: string; rg_region_desc: string | null }
type EntityOption = { ge_region_id: string; ge_entity_id: string; ge_entity_desc: string | null }

const fields: Array<[string, string, string, "text" | "email" | "date" | "number" | "textarea" | "flag", number?]> = [
  ["br_branch_desc", "Branch description", "Business name or description.", "text", 30],
  ["br_branch_short", "Short name", "Short display name.", "text", 50],
  ["br_branch_add_1", "Address line 1", "Primary branch address.", "text", 225],
  ["br_branch_add_2", "Address line 2", "Additional address line.", "text", 100],
  ["br_branch_add_3", "Address line 3", "Additional address or district.", "text", 100],
  ["br_city", "City", "City or municipality.", "text", 50],
  ["br_postal_code", "Postal code", "Postal code.", "text", 5],
  ["br_branch_phone", "Phone", "Primary branch phone.", "text", 20],
  ["br_branch_fax", "Fax", "Fax number.", "text", 20],
  ["br_branch_email", "Email", "Primary branch email.", "email", 50],
  ["br_branch_manager", "Branch manager", "Branch manager code or name.", "text", 20],
  ["br_branch_admin_head", "Administrative head", "Administrative head code.", "text", 20],
  ["br_branch_contact_person1", "Contact person 1", "Primary contact person.", "text", 20],
  ["br_branch_cp1_title", "Contact 1 title", "Primary contact title.", "text", 15],
  ["br_branch_contact_person2", "Contact person 2", "Secondary contact person.", "text", 20],
  ["br_branch_cp2_title1", "Contact 2 title", "Secondary contact title.", "text", 15],
  ["br_pkp", "PKP", "Y or N PKP status.", "flag"],
  ["br_branch_npwp", "Branch NPWP", "Branch tax identification number.", "text", 30],
  ["br_branch_no_pengukuhan_pkp", "PKP confirmation number", "Branch PKP confirmation number.", "text", 30],
  ["br_branch_date_pengukuhan_pkp", "PKP confirmation date", "Date of PKP confirmation.", "date"],
  ["br_branch_user_define1", "User field 1", "Custom branch field 1.", "text", 100],
  ["br_branch_user_define2", "User field 2", "Custom branch field 2.", "text", 100],
  ["br_last_sequence1", "Last sequence 1", "Last number from sequence 1.", "number"],
  ["br_last_sequence2", "Last sequence 2", "Last number from sequence 2.", "number"],
  ["br_min_seq_no", "Minimum sequence", "Minimum allowed sequence.", "text", 9],
  ["br_max_seq_no", "Maximum sequence", "Maximum allowed sequence.", "text", 9],
  ["br_gl_entity_initial", "GL entity initial", "General ledger entity initial.", "text", 5],
  ["br_branch_initial", "Branch initial", "Short branch initial.", "text", 5],
  ["br_branch_tax_invoice_no", "Tax invoice number", "Branch tax invoice reference.", "text", 50],
  ["br_remarks", "Remarks", "Additional notes.", "textarea", 255],
  ["br_pin", "PIN", "Branch PIN or external reference.", "text", 25],
  ["br_lat", "Latitude", "Branch latitude.", "text", 25],
  ["br_lng", "Longitude", "Branch longitude.", "text", 25],
  ["br_branch_txt", "Branch text", "Additional branch text code.", "text", 10],
  ["br_email_alert", "Alert email", "Branch alert email.", "email", 50],
  ["br_main_branch_flag", "Main branch", "Y or N main branch status.", "flag"],
  ["br_depo_flag", "Depot", "Y or N depot status.", "flag"],
  ["br_branch_user_define3", "User field 3", "Custom branch field 3.", "text", 100],
  ["br_branch_user_define4", "User field 4", "Custom branch field 4.", "text", 100],
  ["br_branch_user_define5", "User field 5", "Custom branch field 5.", "text", 100],
  ["br_branch_user_define6", "User field 6", "Custom branch field 6.", "text", 100],
  ["br_branch_xap_sp", "XAP sales price", "XAP sales price reference.", "text", 30],
  ["br_branch_xap_bp", "XAP business partner", "XAP business partner reference.", "text", 30],
  ["br_branch_xap_py", "XAP payment", "XAP payment reference.", "text", 30],
  ["br_branch_xap_sh", "XAP shipment", "XAP shipment reference.", "text", 30],
  ["br_active_flag", "Active", "Y or N active status.", "flag"],
  ["br_nitku", "NITKU", "Branch NITKU tax reference.", "text", 30],
  ["br_rekening1", "Account 1", "First bank account number.", "text", 30],
  ["br_rekening1_desc", "Account 1 description", "Description for account 1.", "text", 100],
  ["br_rekening2", "Account 2", "Second bank account number.", "text", 30],
  ["br_rekening2_desc", "Account 2 description", "Description for account 2.", "text", 100],
  ["br_rekening3", "Account 3", "Third bank account number.", "text", 30],
  ["br_rekening3_desc", "Account 3 description", "Description for account 3.", "text", 100],
]

const excelColumns: ExcelColumn[] = [
  { key: "br_region", header: "br_region" },
  { key: "br_entity", header: "br_entity" },
  { key: "br_branch_id", header: "br_branch_id" },
  ...fields.map(([name]) => ({ key: name, header: name })),
]

export function BranchPage() {
  const [rows, setRows] = useState<BranchRecord[]>([])
  const [regions, setRegions] = useState<RegionOption[]>([])
  const [entities, setEntities] = useState<EntityOption[]>([])
  const [total, setTotal] = useState(0)
  const [pageCount, setPageCount] = useState(1)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [searchDraft, setSearchDraft] = useState("")
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })
  const [sorting, setSorting] = useState<SortingState>([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<BranchRecord | null>(null)
  const [values, setValues] = useState<Record<string, unknown>>({ br_main_branch_flag: "N", br_depo_flag: "N" })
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
      const result = await listMasterData<BranchRecord>("branches", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load branches",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, sorting, search])
  const loadRelations = useCallback(async () => {
    try {
      const regionParams = new URLSearchParams({ page: "1", per_page: "100", sort: "rg_region_code", direction: "asc" })
      const regionResult = await listMasterData<RegionOption & { id: string }>("regions", regionParams)
      setRegions(
        regionResult.data.map((region) => ({
          rg_region_code: region.rg_region_code,
          rg_region_desc: region.rg_region_desc,
        })),
      )
      const entityParams = new URLSearchParams({ page: "1", per_page: "100", sort: "ge_entity_id", direction: "asc" })
      const entityResult = await listMasterData<EntityOption & { id: string }>("entities", entityParams)
      setEntities(entityResult.data)
    } catch (cause) {
      toast.add({
        title: "Could not load branch relations",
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
    const timeout = window.setTimeout(() => void loadRelations(), 0)
    return () => window.clearTimeout(timeout)
  }, [loadRelations])

  const openDrawer = useCallback((record: BranchRecord | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : { br_main_branch_flag: "N", br_depo_flag: "N" })
    setDrawerOpen(true)
  }, [])
  const removeBranch = useCallback(
    async (record: BranchRecord) => {
      if (!(await confirmDelete("Delete this branch?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("branches", record.id)
        toast.add({ title: "Branch deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete branch",
          description: cause instanceof Error ? cause.message : "Please try again.",
          type: "error",
        })
      }
    },
    [load],
  )

  const columnHelper = useMemo(() => createColumnHelper<BranchRecord>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor("br_region", { header: "Region" }),
      columnHelper.accessor("br_entity", { header: "Entity" }),
      columnHelper.accessor("br_branch_id", {
        header: "Branch ID",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("br_branch_desc", { header: "Description" }),
      columnHelper.accessor("br_city", { header: "City" }),
      columnHelper.accessor("br_active_flag", { header: "Active" }),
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
              <DropdownMenuItem className="text-destructive" onClick={() => void removeBranch(row.original)}>
                <Trash2Icon data-icon="inline-start" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      }),
    ],
    [columnHelper, openDrawer, removeBranch],
  )
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      if (editing) await updateMasterData("branches", editing.id, values)
      else await createMasterData("branches", values)
      toast.add({ title: editing ? "Branch updated" : "Branch created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save branch",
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
      const result = await importMasterData("branches", { rows })
      toast.add({
        title: "Import completed",
        description: `${result.imported} branch(es) imported successfully.`,
        type: "success",
      })
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not import branches",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }
  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("branches")
      await downloadExcel(result.data, excelColumns, "branches.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export branches",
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
      .map(([name, label, description, type, maxLength]) => (
        <Field key={name}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          {type === "textarea" ? (
            <Textarea
              id={name}
              value={String(values[name] ?? "")}
              onChange={(event) => setField(name, event.target.value)}
              maxLength={maxLength}
            />
          ) : type === "flag" ? (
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
              type={type === "number" ? "number" : type === "email" ? "email" : "text"}
              value={String(values[name] ?? "")}
              onChange={(event) => setField(name, event.target.value)}
              maxLength={maxLength}
            />
          )}
          <FieldDescription>{description}</FieldDescription>
        </Field>
      ))
  }
  const filteredEntities = entities.filter((entity) => !values.br_region || entity.ge_region_id === values.br_region)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SALES ORGANIZATION</p>
          <h1 className="text-2xl font-semibold tracking-tight">Branch</h1>
          <p className="text-sm text-muted-foreground">Manage branch records across regions and entities.</p>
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
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "branches.xlsx")}>
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="branches" title="Branches" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add branch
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
            placeholder="Search branches..."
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
            <DrawerTitle>{editing ? "Edit Branch" : "Create Branch"}</DrawerTitle>
            <DrawerDescription>
              Configure branch identity, location, tax, sequence, status, and banking settings.
            </DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <div className="flex flex-col gap-6">
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Branch identity</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel>Region *</FieldLabel>
                      <Select
                        value={String(values.br_region ?? "")}
                        onValueChange={(value) =>
                          setValues((current) => ({ ...current, br_region: value, br_entity: "" }))
                        }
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
                      <FieldDescription>Choose a sales region.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel>Entity *</FieldLabel>
                      <Select
                        value={String(values.br_entity ?? "")}
                        onValueChange={(value) => setField("br_entity", value)}
                        disabled={!values.br_region}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select entity" />
                        </SelectTrigger>
                        <SelectContent>
                          {filteredEntities.map((entity) => (
                            <SelectItem
                              key={`${entity.ge_region_id}-${entity.ge_entity_id}`}
                              value={entity.ge_entity_id}
                            >
                              {entity.ge_entity_id} - {entity.ge_entity_desc ?? "Entity"}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldDescription>Choose an entity belonging to the selected region.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="br_branch_id">Branch ID *</FieldLabel>
                      <Input
                        id="br_branch_id"
                        value={String(values.br_branch_id ?? "")}
                        onChange={(event) => setField("br_branch_id", event.target.value)}
                        maxLength={20}
                        required
                      />
                      <FieldDescription>Unique branch ID within region and entity.</FieldDescription>
                    </Field>
                    {renderFields(["br_branch_desc", "br_branch_short"])}
                  </FieldGroup>
                </section>
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Address and contact</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {renderFields([
                      "br_branch_add_1",
                      "br_branch_add_2",
                      "br_branch_add_3",
                      "br_city",
                      "br_postal_code",
                      "br_branch_phone",
                      "br_branch_fax",
                      "br_branch_email",
                      "br_branch_manager",
                      "br_branch_admin_head",
                      "br_branch_contact_person1",
                      "br_branch_cp1_title",
                      "br_branch_contact_person2",
                      "br_branch_cp2_title1",
                    ])}
                  </FieldGroup>
                </section>
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Tax and PKP</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {renderFields([
                      "br_pkp",
                      "br_branch_npwp",
                      "br_branch_no_pengukuhan_pkp",
                      "br_branch_date_pengukuhan_pkp",
                      "br_branch_tax_invoice_no",
                      "br_nitku",
                    ])}
                  </FieldGroup>
                </section>
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Sequence and GL settings</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {renderFields([
                      "br_last_sequence1",
                      "br_last_sequence2",
                      "br_min_seq_no",
                      "br_max_seq_no",
                      "br_gl_entity_initial",
                      "br_branch_initial",
                    ])}
                  </FieldGroup>
                </section>
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Status and custom fields</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {renderFields([
                      "br_active_flag",
                      "br_main_branch_flag",
                      "br_depo_flag",
                      "br_email_alert",
                      "br_branch_txt",
                      "br_pin",
                      "br_lat",
                      "br_lng",
                      "br_remarks",
                      "br_branch_user_define1",
                      "br_branch_user_define2",
                      "br_branch_user_define3",
                      "br_branch_user_define4",
                      "br_branch_user_define5",
                      "br_branch_user_define6",
                      "br_branch_xap_sp",
                      "br_branch_xap_bp",
                      "br_branch_xap_py",
                      "br_branch_xap_sh",
                    ])}
                  </FieldGroup>
                </section>
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Bank accounts</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {renderFields([
                      "br_rekening1",
                      "br_rekening1_desc",
                      "br_rekening2",
                      "br_rekening2_desc",
                      "br_rekening3",
                      "br_rekening3_desc",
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
