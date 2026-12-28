import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { createColumnHelper, type PaginationState, type SortingState } from "@tanstack/react-table"
import { DownloadIcon, EllipsisIcon, FileDownIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react"

import { ImportExcelDialog } from "@/components/import-excel-dialog"
import { ServerDataTable } from "@/components/server-data-table"
import { Button } from "@/components/ui/button"
import { DatePicker } from "@/components/ui/date-picker"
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
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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

type SalesmanArea = { sa_area_id: string }

type ProductLine = {
  ssp_product_line: string
  ssp_spgm_group?: string | null
  ssp_min_value?: number | string | null
  ssp_user_id?: string | null
}

type Row = {
  id: string
  gms_region: string
  gms_entity: string
  gms_branch: string
  gms_employee: string
  gms_salesman_id: string
  gms_salesman_name: string | null
  gms_salesman_long_name: string | null
  gms_upper_level: string | null
  gms_group: string | null
  gms_category: string | null
  gms_operation_type: string | null
  gms_txn_date: string | null
  gms_wh_loc1: string | null
  gms_wh_loc2: string | null
  gms_active_flag: "Y" | "N" | null
  gms_sfa: "Y" | "N" | null
  gms_pass: string | null
  gms_siklus: number | null
  gms_salesman_area: string | null
  gms_license_plate: string | null
  gms_license_type: string | null
  gms_license_id: string | null
  gms_license_start: string | null
  gms_license_end: string | null
  gms_work_time: number | null
  gms_zona_id: string | null
  gms_notif_flag: "Y" | "N" | null
  gms_non_route_flag: "Y" | "N" | null
  product_lines?: ProductLine[]
  areas?: SalesmanArea[]
}

type Options = {
  regions: Array<{ rg_region_code: string; rg_region_desc: string | null }>
  entities: Array<{ ge_region_id: string; ge_entity_id: string; ge_entity_desc: string | null }>
  branches: Array<{ br_region: string; br_entity: string; br_branch_id: string; br_branch_desc: string | null }>
  employees: Array<{ ge_employee_id: string; ge_employee_name: string | null }>
  groups: Array<{ sg_code: string; sg_desc: string | null }>
  categories: Array<{ sc_code: string; sc_desc: string | null }>
  operation_types: Array<{ sopt_code: string; sopt_desc: string | null }>
  warehouses: Array<{
    wh_region: string
    wh_entity: string
    wh_branch_id: string
    wh_loc_id1: string
    wh_loc_id2: string
    wh_loc_name: string | null
  }>
  product_lines: Array<{ pl_prd_line_code: string; pl_prd_line_desc: string | null; pl_prd_line_short: string | null }>
  areas: Array<{ ac_area_id: string; ac_area_desc: string | null }>
}

const excelColumns: ExcelColumn[] = [
  { key: "gms_region", header: "gms_region" },
  { key: "gms_entity", header: "gms_entity" },
  { key: "gms_branch", header: "gms_branch" },
  { key: "gms_employee", header: "gms_employee" },
  { key: "gms_salesman_id", header: "gms_salesman_id" },
  { key: "gms_salesman_name", header: "gms_salesman_name" },
  { key: "gms_active_flag", header: "gms_active_flag" },
]

function warehouseKey(warehouse: Options["warehouses"][number]) {
  return `${warehouse.wh_loc_id1}|${warehouse.wh_loc_id2}`
}

export function SalesmanMasterPage() {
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
  const [productLines, setProductLines] = useState<ProductLine[]>([])
  const [areas, setAreas] = useState<string[]>([])
  const [options, setOptions] = useState<Options>({
    regions: [],
    entities: [],
    branches: [],
    employees: [],
    groups: [],
    categories: [],
    operation_types: [],
    warehouses: [],
    product_lines: [],
    areas: [],
  })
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
      const result = await listMasterData<Row>("salesman-masters", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load salesman masters",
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

  const loadOptions = useCallback(async (region = "", entity = "", branch = "") => {
    const params = new URLSearchParams()
    if (region) params.set("region", region)
    if (entity) params.set("entity", entity)
    if (branch) params.set("branch", branch)
    const token = sessionStorage.getItem("ids.auth.token")
    try {
      const response = await fetch(`/api/salesman-masters/options?${params}`, {
        headers: { Accept: "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message ?? "Could not load salesman options.")
      setOptions({
        regions: Array.isArray(data.regions) ? data.regions : [],
        entities: Array.isArray(data.entities) ? data.entities : [],
        branches: Array.isArray(data.branches) ? data.branches : [],
        employees: Array.isArray(data.employees) ? data.employees : [],
        groups: Array.isArray(data.groups) ? data.groups : [],
        categories: Array.isArray(data.categories) ? data.categories : [],
        operation_types: Array.isArray(data.operation_types) ? data.operation_types : [],
        warehouses: Array.isArray(data.warehouses) ? data.warehouses : [],
        product_lines: Array.isArray(data.product_lines) ? data.product_lines : [],
        areas: Array.isArray(data.areas) ? data.areas : [],
      })
    } catch (cause) {
      toast.add({
        title: "Could not load salesman options",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }, [])

  useEffect(() => {
    void loadOptions()
  }, [loadOptions])

  const openDrawer = useCallback(
    (record: Row | null = null) => {
      setEditing(record)
      const initial = record
        ? { ...record }
        : {
            gms_employee: "99999",
            gms_active_flag: "Y",
            gms_sfa: "N",
            gms_siklus: 3,
            gms_notif_flag: "N",
            gms_non_route_flag: "Y",
            gms_pass: "",
          }
      setValues(initial)
      setProductLines(record?.product_lines?.map((line) => ({ ...line })) ?? [])
      setAreas(record?.areas?.map((area) => area.sa_area_id) ?? [])
      if (record) void loadOptions(record.gms_region, record.gms_entity, record.gms_branch)
      setDrawerOpen(true)
    },
    [loadOptions],
  )

  const removeRecord = useCallback(
    async (record: Row) => {
      if (!(await confirmDelete("Delete this salesman master?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("salesman-masters", record.id)
        toast.add({ title: "Salesman master deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete salesman master",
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
      columnHelper.accessor("gms_salesman_id", {
        header: "Salesman ID",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("gms_salesman_name", { header: "Name" }),
      columnHelper.accessor("gms_region", { header: "Region" }),
      columnHelper.accessor("gms_entity", { header: "Entity" }),
      columnHelper.accessor("gms_branch", { header: "Branch" }),
      columnHelper.accessor("gms_active_flag", { header: "Active", cell: (info) => info.getValue() ?? "N" }),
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
    if (areas.some((area) => !area)) {
      toast.add({ title: "Select all areas", description: "Every area row must select a value.", type: "validation" })
      return
    }
    if (new Set(areas).size !== areas.length) {
      toast.add({ title: "Duplicate area", description: "Each area can only be selected once.", type: "validation" })
      return
    }
    event.preventDefault()
    const lineCodes = productLines.map((line) => line.ssp_product_line).filter((code) => code)
    if (productLines.some((line) => !line.ssp_product_line)) {
      toast.add({
        title: "Select all product lines",
        description: "Every product line row must select a value.",
        type: "validation",
      })
      return
    }
    if (new Set(lineCodes).size !== lineCodes.length) {
      toast.add({
        title: "Duplicate product line",
        description: "Each product line can only be selected once.",
        type: "validation",
      })
      return
    }
    setSaving(true)
    try {
      const payload = {
        ...values,
        gms_salesman_area: values.gms_salesman_area ?? null,
        product_lines: productLines,
        areas,
      }
      if (editing) await updateMasterData("salesman-masters", editing.id, payload)
      else await createMasterData("salesman-masters", payload)
      toast.add({ title: editing ? "Salesman master updated" : "Salesman master created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save salesman master",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    const result = await exportMasterData<Record<string, unknown>>("salesman-masters")
    await downloadExcel(result.data, excelColumns, "salesman-masters.xlsx")
  }

  const regionOptions = (options.regions ?? []).map((item) => ({
    value: item.rg_region_code,
    label: item.rg_region_desc ? `${item.rg_region_code} - ${item.rg_region_desc}` : item.rg_region_code,
  }))
  const entityOptions = (options.entities ?? []).map((item) => ({
    value: item.ge_entity_id,
    label: item.ge_entity_desc ? `${item.ge_entity_id} - ${item.ge_entity_desc}` : item.ge_entity_id,
  }))
  const branchOptions = (options.branches ?? []).map((item) => ({
    value: item.br_branch_id,
    label: item.br_branch_desc ? `${item.br_branch_id} - ${item.br_branch_desc}` : item.br_branch_id,
  }))
  const employeeOptions = (options.employees ?? []).map((item) => ({
    value: item.ge_employee_id,
    label: item.ge_employee_name ? `${item.ge_employee_id} - ${item.ge_employee_name}` : item.ge_employee_id,
  }))
  const groupOptions = (options.groups ?? []).map((item) => ({
    value: item.sg_code,
    label: item.sg_desc ? `${item.sg_code} - ${item.sg_desc}` : item.sg_code,
  }))
  const categoryOptions = (options.categories ?? []).map((item) => ({
    value: item.sc_code,
    label: item.sc_desc ? `${item.sc_code} - ${item.sc_desc}` : item.sc_code,
  }))
  const operationOptions = (options.operation_types ?? []).map((item) => ({
    value: item.sopt_code,
    label: item.sopt_desc ? `${item.sopt_code} - ${item.sopt_desc}` : item.sopt_code,
  }))
  const warehouseOptions = (options.warehouses ?? []).map((item) => ({
    value: warehouseKey(item),
    label: `${item.wh_loc_id1}${item.wh_loc_id2 ? ` / ${item.wh_loc_id2}` : ""}${item.wh_loc_name ? ` - ${item.wh_loc_name}` : ""}`,
  }))
  const areaOptions = (options.areas ?? []).map((item) => ({
    value: item.ac_area_id,
    label: item.ac_area_desc ? `${item.ac_area_id} - ${item.ac_area_desc}` : item.ac_area_id,
  }))
  const productLineOptions = (options.product_lines ?? []).map((item) => ({
    value: item.pl_prd_line_code,
    label: `${item.pl_prd_line_code}${item.pl_prd_line_desc ? ` - ${item.pl_prd_line_desc}` : ""}`,
  }))

  function setValue(field: string, value: unknown) {
    setValues((current) => ({ ...current, [field]: value }))
  }
  function setRegion(region: string) {
    setValue("gms_region", region)
    setValue("gms_entity", "")
    setValue("gms_branch", "")
    setValue("gms_wh_loc1", "")
    setValue("gms_wh_loc2", "")
    void loadOptions(region)
  }
  function setEntity(entity: string) {
    setValue("gms_entity", entity)
    setValue("gms_branch", "")
    setValue("gms_wh_loc1", "")
    setValue("gms_wh_loc2", "")
    void loadOptions(String(values.gms_region ?? ""), entity)
  }
  function setBranch(branch: string) {
    setValue("gms_branch", branch)
    setValue("gms_wh_loc1", "")
    setValue("gms_wh_loc2", "")
    void loadOptions(String(values.gms_region ?? ""), String(values.gms_entity ?? ""), branch)
  }

  function setWarehouse(value: string) {
    const [loc1 = "", loc2 = ""] = value.split("|")
    setValue("gms_wh_loc1", loc1)
    setValue("gms_wh_loc2", loc2)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SALES ORDER / SALESMAN</p>
          <h1 className="text-2xl font-semibold tracking-tight">Salesman Master</h1>
          <p className="text-sm text-muted-foreground">
            Manage salesman identity, organization, device, and product lines.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "salesman-masters.xlsx")}>
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="salesman-masters" title="Salesman Masters" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add salesman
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
            placeholder="Search salesmen..."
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
        <DrawerContent className="!w-full !max-w-full sm:!w-[78vw] sm:!max-w-[78vw] flex h-full flex-col">
          <DrawerHeader className="border-b px-4 py-2">
            <DrawerTitle>{editing ? "Edit Salesman Master" : "Create Salesman Master"}</DrawerTitle>
            <DrawerDescription>Complete the salesman and product line information below.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <div className="grid gap-5 xl:grid-cols-2">
                <section className="rounded-lg border p-4">
                  <h2 className="mb-4 text-sm font-semibold">Organization</h2>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <Field>
                      <FieldLabel>Region *</FieldLabel>
                      <OptionCombobox
                        value={String(values.gms_region ?? "")}
                        options={regionOptions}
                        placeholder="Select region"
                        onChange={setRegion}
                      />
                    </Field>
                    <Field>
                      <FieldLabel>Entity *</FieldLabel>
                      <OptionCombobox
                        value={String(values.gms_entity ?? "")}
                        options={entityOptions}
                        placeholder="Select entity"
                        onChange={setEntity}
                        disabled={!String(values.gms_region ?? "")}
                      />
                    </Field>
                    <Field>
                      <FieldLabel>Branch *</FieldLabel>
                      <OptionCombobox
                        value={String(values.gms_branch ?? "")}
                        options={branchOptions}
                        placeholder="Select branch"
                        onChange={setBranch}
                        disabled={!String(values.gms_entity ?? "")}
                      />
                    </Field>
                  </FieldGroup>
                </section>

                <section className="rounded-lg border p-4">
                  <h2 className="mb-4 text-sm font-semibold">Identity</h2>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel>Employee *</FieldLabel>
                      <OptionCombobox
                        value={String(values.gms_employee ?? "99999")}
                        options={employeeOptions}
                        placeholder="Select employee"
                        onChange={(value) => setValue("gms_employee", value)}
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="gms_salesman_id">Salesman ID *</FieldLabel>
                      <Input
                        id="gms_salesman_id"
                        value={String(values.gms_salesman_id ?? "")}
                        onChange={(event) => setValue("gms_salesman_id", event.target.value)}
                        maxLength={20}
                        required
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="gms_salesman_name">Name</FieldLabel>
                      <Input
                        id="gms_salesman_name"
                        value={String(values.gms_salesman_name ?? "")}
                        onChange={(event) => setValue("gms_salesman_name", event.target.value)}
                        maxLength={30}
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="gms_salesman_long_name">Long Name</FieldLabel>
                      <Input
                        id="gms_salesman_long_name"
                        value={String(values.gms_salesman_long_name ?? "")}
                        onChange={(event) => setValue("gms_salesman_long_name", event.target.value)}
                        maxLength={100}
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="gms_upper_level">Upper Level</FieldLabel>
                      <Input
                        id="gms_upper_level"
                        value={String(values.gms_upper_level ?? "")}
                        onChange={(event) => setValue("gms_upper_level", event.target.value)}
                        maxLength={20}
                      />
                    </Field>
                  </FieldGroup>
                </section>

                <section className="rounded-lg border p-4">
                  <h2 className="mb-4 text-sm font-semibold">Sales Configuration</h2>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel>Group</FieldLabel>
                      <OptionCombobox
                        value={String(values.gms_group ?? "")}
                        options={groupOptions}
                        placeholder="Select group"
                        onChange={(value) => setValue("gms_group", value)}
                      />
                    </Field>
                    <Field>
                      <FieldLabel>Category</FieldLabel>
                      <OptionCombobox
                        value={String(values.gms_category ?? "")}
                        options={categoryOptions}
                        placeholder="Select category"
                        onChange={(value) => setValue("gms_category", value)}
                      />
                    </Field>
                    <Field>
                      <FieldLabel>Operation Type</FieldLabel>
                      <OptionCombobox
                        value={String(values.gms_operation_type ?? "")}
                        options={operationOptions}
                        placeholder="Select operation type"
                        onChange={(value) => setValue("gms_operation_type", value)}
                      />
                    </Field>
                    <Field>
                      <FieldLabel>TXN Date</FieldLabel>
                      <DatePicker
                        value={String(values.gms_txn_date ?? "")}
                        onChange={(value) => setValue("gms_txn_date", value)}
                        placeholder="Pick transaction date"
                      />
                    </Field>
                    <Field>
                      <FieldLabel>Wh Loc</FieldLabel>
                      <OptionCombobox
                        value={`${String(values.gms_wh_loc1 ?? "")}|${String(values.gms_wh_loc2 ?? "")}`}
                        options={warehouseOptions}
                        placeholder="Select warehouse"
                        onChange={setWarehouse}
                        disabled={
                          !String(values.gms_region ?? "") ||
                          !String(values.gms_entity ?? "") ||
                          !String(values.gms_branch ?? "")
                        }
                      />
                      <FieldDescription>
                        Warehouse locations follow the selected Region, Entity, and Branch.
                      </FieldDescription>
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="gms_siklus">Week</FieldLabel>
                      <OptionCombobox
                        value={String(values.gms_siklus ?? 3)}
                        options={[
                          { value: "3", label: "3" },
                          { value: "4", label: "4" },
                          { value: "5", label: "5" },
                        ]}
                        placeholder="Select week"
                        onChange={(value) => setValue("gms_siklus", Number(value))}
                      />
                    </Field>
                    <Field>
                      <FieldLabel>Active Flag</FieldLabel>
                      <div className="flex h-9 items-center">
                        <Switch
                          checked={String(values.gms_active_flag ?? "Y") === "Y"}
                          onCheckedChange={(checked) => setValue("gms_active_flag", checked ? "Y" : "N")}
                        />
                      </div>
                    </Field>
                  </FieldGroup>
                </section>

                <section className="rounded-lg border p-4">
                  <h2 className="mb-4 text-sm font-semibold">Device & License</h2>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel>SFA User</FieldLabel>
                      <div className="flex h-9 items-center">
                        <Switch
                          checked={String(values.gms_sfa ?? "N") === "Y"}
                          onCheckedChange={(checked) => setValue("gms_sfa", checked ? "Y" : "N")}
                        />
                      </div>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="gms_pass">Password for Device</FieldLabel>
                      <Input
                        id="gms_pass"
                        value={String(values.gms_pass ?? "")}
                        onChange={(event) => setValue("gms_pass", event.target.value)}
                        maxLength={20}
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="gms_license_plate">License Plate</FieldLabel>
                      <Input
                        id="gms_license_plate"
                        value={String(values.gms_license_plate ?? "")}
                        onChange={(event) => setValue("gms_license_plate", event.target.value)}
                        maxLength={20}
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="gms_license_type">License Type</FieldLabel>
                      <Input
                        id="gms_license_type"
                        value={String(values.gms_license_type ?? "")}
                        onChange={(event) => setValue("gms_license_type", event.target.value)}
                        maxLength={5}
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="gms_license_id">License ID</FieldLabel>
                      <Input
                        id="gms_license_id"
                        value={String(values.gms_license_id ?? "")}
                        onChange={(event) => setValue("gms_license_id", event.target.value)}
                        maxLength={20}
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="gms_zona_id">Zona ID</FieldLabel>
                      <Input
                        id="gms_zona_id"
                        value={String(values.gms_zona_id ?? "")}
                        onChange={(event) => setValue("gms_zona_id", event.target.value)}
                        maxLength={20}
                      />
                    </Field>
                    <Field>
                      <FieldLabel>License Start</FieldLabel>
                      <DatePicker
                        value={String(values.gms_license_start ?? "")}
                        onChange={(value) => setValue("gms_license_start", value)}
                        placeholder="Pick start date"
                      />
                    </Field>
                    <Field>
                      <FieldLabel>License End</FieldLabel>
                      <DatePicker
                        value={String(values.gms_license_end ?? "")}
                        onChange={(value) => setValue("gms_license_end", value)}
                        placeholder="Pick end date"
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="gms_work_time">Work Time</FieldLabel>
                      <Input
                        id="gms_work_time"
                        type="number"
                        value={String(values.gms_work_time ?? "")}
                        onChange={(event) =>
                          setValue("gms_work_time", event.target.value === "" ? null : Number(event.target.value))
                        }
                      />
                    </Field>
                    <Field>
                      <FieldLabel>Notif Flag</FieldLabel>
                      <div className="flex h-9 items-center">
                        <Switch
                          checked={String(values.gms_notif_flag ?? "N") === "Y"}
                          onCheckedChange={(checked) => setValue("gms_notif_flag", checked ? "Y" : "N")}
                        />
                      </div>
                    </Field>
                    <Field>
                      <FieldLabel>Non Route Flag</FieldLabel>
                      <div className="flex h-9 items-center">
                        <Switch
                          checked={String(values.gms_non_route_flag ?? "Y") === "Y"}
                          onCheckedChange={(checked) => setValue("gms_non_route_flag", checked ? "Y" : "N")}
                        />
                      </div>
                    </Field>
                  </FieldGroup>
                </section>

                <section className="rounded-lg border p-4 xl:col-span-2">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-semibold">Areas</h2>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setAreas((current) => [...current, ""])}
                    >
                      <PlusIcon data-icon="inline-start" />
                      Add area
                    </Button>
                  </div>
                  {areas.length === 0 ? (
                    <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                      No areas added.
                    </p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Area</TableHead>
                          <TableHead className="w-16"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {areas.map((area, index) => (
                          <TableRow key={`${area || "blank"}-${index}`}>
                            <TableCell>
                              <OptionCombobox
                                value={area}
                                options={areaOptions.filter(
                                  (option) => option.value === area || !areas.includes(option.value),
                                )}
                                placeholder="Select area"
                                onChange={(value) =>
                                  setAreas((current) =>
                                    current.map((item, itemIndex) => (itemIndex === index ? value : item)),
                                  )
                                }
                              />
                            </TableCell>
                            <TableCell>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                aria-label="Remove area"
                                onClick={() =>
                                  setAreas((current) => current.filter((_, itemIndex) => itemIndex !== index))
                                }
                              >
                                <Trash2Icon data-icon="inline" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </section>

                <section className="rounded-lg border p-4 xl:col-span-2">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-semibold">Product Lines</h2>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setProductLines((current) => [...current, { ssp_product_line: "", ssp_min_value: "" }])
                      }
                    >
                      <PlusIcon data-icon="inline-start" />
                      Add product line
                    </Button>
                  </div>
                  {productLines.length === 0 ? (
                    <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                      No product lines added.
                    </p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Product Line</TableHead>
                          <TableHead>Group</TableHead>
                          <TableHead>Minimum Value Order</TableHead>
                          <TableHead className="w-16"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {productLines.map((line, index) => (
                          <TableRow key={index}>
                            <TableCell>
                              <OptionCombobox
                                value={line.ssp_product_line}
                                options={productLineOptions.filter(
                                  (option) =>
                                    option.value === line.ssp_product_line ||
                                    !productLines.some((item) => item.ssp_product_line === option.value),
                                )}
                                placeholder="Select product line"
                                onChange={(value) =>
                                  setProductLines((current) =>
                                    current.map((item, itemIndex) =>
                                      itemIndex === index ? { ...item, ssp_product_line: value } : item,
                                    ),
                                  )
                                }
                              />
                            </TableCell>
                            <TableCell>
                              <OptionCombobox
                                value={String(line.ssp_spgm_group ?? values.gms_group ?? "")}
                                options={groupOptions}
                                placeholder="Select group"
                                onChange={(value) =>
                                  setProductLines((current) =>
                                    current.map((item, itemIndex) =>
                                      itemIndex === index ? { ...item, ssp_spgm_group: value } : item,
                                    ),
                                  )
                                }
                              />
                            </TableCell>
                            <TableCell>
                              <Input
                                type="number"
                                step="0.0001"
                                value={String(line.ssp_min_value ?? "")}
                                onChange={(event) =>
                                  setProductLines((current) =>
                                    current.map((item, itemIndex) =>
                                      itemIndex === index ? { ...item, ssp_min_value: event.target.value } : item,
                                    ),
                                  )
                                }
                              />
                            </TableCell>
                            <TableCell>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                aria-label="Remove product line"
                                onClick={() =>
                                  setProductLines((current) => current.filter((_, itemIndex) => itemIndex !== index))
                                }
                              >
                                <Trash2Icon data-icon="inline" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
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
