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
import { Switch } from "@/components/ui/switch"
import { DatePicker } from "@/components/ui/date-picker"
import { toast } from "@/components/ui/toast"
import { downloadExcel, downloadExcelTemplate, type ExcelColumn } from "@/lib/excel"
import {
  createMasterData,
  deleteMasterData,
  exportMasterData,
  listMasterData,
  updateMasterData,
} from "@/lib/master-data"

type EmployeeRecord = {
  id: string
  ge_region: string | null
  ge_entity: string | null
  ge_branch: string | null
  ge_employee_id: string
  ge_employee_name: string | null
  ge_employee_level: string | null
  ge_active_flag: string | null
  [key: string]: unknown
}

type EmployeeLevel = {
  et_emp_type: string
  et_emp_desc: string | null
}

type EmployeeField = {
  name: string
  label: string
  description: string
  required?: boolean
  maxLength?: number
  type?: "text" | "email" | "date" | "number" | "flag" | "select"
  options?: Array<{ value: string; label: string }>
}

const excelColumns: ExcelColumn[] = [
  { key: "ge_region", header: "ge_region" },
  { key: "ge_entity", header: "ge_entity" },
  { key: "ge_branch", header: "ge_branch" },
  { key: "ge_employee_id", header: "ge_employee_id" },
  { key: "ge_employee_name", header: "ge_employee_name" },
  { key: "ge_employee_level", header: "ge_employee_level" },
  { key: "ge_active_flag", header: "ge_active_flag" },
  { key: "ge_incentive_group", header: "ge_incentive_group" },
  { key: "ge_recomen_by", header: "ge_recomen_by" },
  { key: "ge_sex", header: "ge_sex" },
  { key: "ge_marital_status", header: "ge_marital_status" },
  { key: "ge_join_date", header: "ge_join_date" },
  { key: "ge_address1", header: "ge_address1" },
  { key: "ge_address2", header: "ge_address2" },
  { key: "ge_address3", header: "ge_address3" },
  { key: "ge_proviency", header: "ge_proviency" },
  { key: "ge_city", header: "ge_city" },
  { key: "ge_postal_code", header: "ge_postal_code" },
  { key: "ge_phone", header: "ge_phone" },
  { key: "ge_email", header: "ge_email" },
  { key: "ge_last_company", header: "ge_last_company" },
  { key: "ge_mobile_ph1", header: "ge_mobile_ph1" },
  { key: "ge_mobile_ph2", header: "ge_mobile_ph2" },
  { key: "ge_date_of_birth", header: "ge_date_of_birth" },
  { key: "ge_religion", header: "ge_religion" },
  { key: "ge_citizen_id", header: "ge_citizen_id" },
  { key: "ge_bank_account_id", header: "ge_bank_account_id" },
  { key: "ge_bank_account_number", header: "ge_bank_account_number" },
  { key: "ge_last_education_level", header: "ge_last_education_level" },
  { key: "ge_graduation_flag", header: "ge_graduation_flag" },
  { key: "ge_graduation_year", header: "ge_graduation_year" },
  { key: "ge_language_abality1", header: "ge_language_abality1" },
  { key: "ge_language_abality2", header: "ge_language_abality2" },
  { key: "ge_language_abality3", header: "ge_language_abality3" },
  { key: "ge_height", header: "ge_height" },
  { key: "ge_weight", header: "ge_weight" },
  { key: "ge_face", header: "ge_face" },
  { key: "ge_skin", header: "ge_skin" },
  { key: "ge_shirt", header: "ge_shirt" },
  { key: "ge_pants", header: "ge_pants" },
  { key: "ge_shoe", header: "ge_shoe" },
  { key: "ge_family_name", header: "ge_family_name" },
  { key: "ge_familly_address1", header: "ge_familly_address1" },
  { key: "ge_family_phone", header: "ge_family_phone" },
  { key: "ge_sign_path", header: "ge_sign_path" },
]

export function EmployeeMasterPage() {
  const [rows, setRows] = useState<EmployeeRecord[]>([])
  const [total, setTotal] = useState(0)
  const [pageCount, setPageCount] = useState(1)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [searchDraft, setSearchDraft] = useState("")
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })
  const [sorting, setSorting] = useState<SortingState>([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<EmployeeRecord | null>(null)
  const [values, setValues] = useState<Record<string, unknown>>({})
  const [levels, setLevels] = useState<EmployeeLevel[]>([])
  const [saving, setSaving] = useState(false)

  const fields = useMemo<EmployeeField[]>(
    () => [
      { name: "ge_region", label: "Region", description: "Region code.", maxLength: 20 },
      { name: "ge_entity", label: "Entity", description: "Entity code.", maxLength: 20 },
      { name: "ge_branch", label: "Branch", description: "Branch code.", maxLength: 20 },
      {
        name: "ge_employee_id",
        label: "Employee ID",
        description: "Unique employee identifier.",
        required: true,
        maxLength: 20,
      },
      { name: "ge_employee_name", label: "Employee Name", description: "Full employee name.", maxLength: 100 },
      {
        name: "ge_employee_level",
        label: "Employee Level",
        description: "Assigned employee level.",
        type: "select",
        options: levels.map((level) => ({
          value: level.et_emp_type,
          label: level.et_emp_desc ? `${level.et_emp_type} - ${level.et_emp_desc}` : level.et_emp_type,
        })),
      },
      { name: "ge_active_flag", label: "Active", description: "Employee active status.", type: "flag" },
      { name: "ge_incentive_group", label: "Incentive Group", description: "Incentive group code.", maxLength: 5 },
      { name: "ge_recomen_by", label: "Recommended By", description: "Recommending person.", maxLength: 30 },
      { name: "ge_sex", label: "Sex", description: "Sex code.", maxLength: 1 },
      { name: "ge_marital_status", label: "Marital Status", description: "Marital status code.", maxLength: 1 },
      { name: "ge_join_date", label: "Join Date", description: "Employment join date.", type: "date" },
      { name: "ge_address1", label: "Address 1", description: "Primary address.", maxLength: 50 },
      { name: "ge_address2", label: "Address 2", description: "Secondary address.", maxLength: 50 },
      { name: "ge_address3", label: "Address 3", description: "Additional address.", maxLength: 50 },
      { name: "ge_proviency", label: "Province", description: "Province or proficiency.", maxLength: 50 },
      { name: "ge_city", label: "City", description: "City of residence.", maxLength: 50 },
      { name: "ge_postal_code", label: "Postal Code", description: "Postal code.", maxLength: 15 },
      { name: "ge_phone", label: "Phone", description: "Primary phone number.", maxLength: 15 },
      { name: "ge_email", label: "Email", description: "Employee email address.", type: "email", maxLength: 50 },
      { name: "ge_last_company", label: "Last Company", description: "Previous company.", maxLength: 20 },
      { name: "ge_mobile_ph1", label: "Mobile 1", description: "Primary mobile number.", maxLength: 15 },
      { name: "ge_mobile_ph2", label: "Mobile 2", description: "Secondary mobile number.", maxLength: 15 },
      { name: "ge_date_of_birth", label: "Date of Birth", description: "Employee date of birth.", type: "date" },
      { name: "ge_religion", label: "Religion", description: "Religion code.", maxLength: 1 },
      { name: "ge_citizen_id", label: "Citizen ID", description: "National identity number.", maxLength: 20 },
      { name: "ge_bank_account_id", label: "Bank Account ID", description: "Bank account identifier.", maxLength: 5 },
      {
        name: "ge_bank_account_number",
        label: "Bank Account Number",
        description: "Bank account number.",
        maxLength: 20,
      },
      {
        name: "ge_last_education_level",
        label: "Education Level",
        description: "Latest education level code.",
        maxLength: 1,
      },
      { name: "ge_graduation_flag", label: "Graduation", description: "Graduation status.", type: "flag" },
      { name: "ge_graduation_year", label: "Graduation Year", description: "Graduation date or year.", type: "date" },
      { name: "ge_language_abality1", label: "Language 1", description: "First language ability.", maxLength: 20 },
      { name: "ge_language_abality2", label: "Language 2", description: "Second language ability.", maxLength: 20 },
      { name: "ge_language_abality3", label: "Language 3", description: "Third language ability.", maxLength: 20 },
      { name: "ge_height", label: "Height", description: "Employee height.", maxLength: 5 },
      { name: "ge_weight", label: "Weight", description: "Employee weight.", maxLength: 5 },
      { name: "ge_face", label: "Face", description: "Face description.", maxLength: 15 },
      { name: "ge_skin", label: "Skin", description: "Skin description.", maxLength: 15 },
      { name: "ge_shirt", label: "Shirt Size", description: "Shirt size.", maxLength: 2 },
      { name: "ge_pants", label: "Pants Size", description: "Pants size.", maxLength: 2 },
      { name: "ge_shoe", label: "Shoe Size", description: "Shoe size.", maxLength: 2 },
      { name: "ge_family_name", label: "Family Name", description: "Family member name.", maxLength: 50 },
      { name: "ge_familly_address1", label: "Family Address", description: "Family address.", maxLength: 100 },
      { name: "ge_family_phone", label: "Family Phone", description: "Family phone number.", maxLength: 15 },
      { name: "ge_sign_path", label: "Signature Path", description: "Stored signature file path.", maxLength: 100 },
    ],
    [levels],
  )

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
      const result = await listMasterData<EmployeeRecord>("employees", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load employees",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, search, sorting])

  const loadLevels = useCallback(async () => {
    try {
      const result = await listMasterData<EmployeeLevel>("employee-levels", new URLSearchParams({ per_page: "100" }))
      setLevels(result.data)
    } catch {
      setLevels([])
    }
  }, [])

  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 0)
    return () => window.clearTimeout(timeout)
  }, [load])

  useEffect(() => {
    const timeout = window.setTimeout(() => void loadLevels(), 0)
    return () => window.clearTimeout(timeout)
  }, [loadLevels])

  const openDrawer = useCallback((record: EmployeeRecord | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : {})
    setDrawerOpen(true)
  }, [])

  const removeRecord = useCallback(
    async (record: EmployeeRecord) => {
      if (!(await confirmDelete("Delete this employee?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("employees", record.id)
        toast.add({ title: "Employee deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete employee",
          description: cause instanceof Error ? cause.message : "Please try again.",
          type: "error",
        })
      }
    },
    [load],
  )

  const columnHelper = useMemo(() => createColumnHelper<EmployeeRecord>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor("ge_employee_id", {
        header: "Employee ID",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("ge_employee_name", { header: "Employee Name" }),
      columnHelper.accessor("ge_employee_level", { header: "Level" }),
      columnHelper.accessor("ge_active_flag", { header: "Active" }),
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
      if (editing) await updateMasterData("employees", editing.id, values)
      else await createMasterData("employees", values)
      toast.add({ title: editing ? "Employee updated" : "Employee created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save employee",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("employees")
      await downloadExcel(result.data, excelColumns, "employees.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export employees",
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
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SALES ORDER / EMPLOYEE</p>
          <h1 className="text-2xl font-semibold tracking-tight">Employee Master</h1>
          <p className="text-sm text-muted-foreground">Manage employee records and reference information.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "employees.xlsx")}>
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="employees" title="Employees" onImported={load} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add employee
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
            placeholder="Search employees..."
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
            <DrawerTitle>{editing ? "Edit Employee" : "Create Employee"}</DrawerTitle>
            <DrawerDescription>Enter employee information in the fields below.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {fields.map((field) => (
                  <Field key={field.name}>
                    <FieldLabel htmlFor={field.name}>
                      {field.label}
                      {field.required ? " *" : ""}
                    </FieldLabel>
                    {field.type === "flag" ? (
                      <div className="flex h-9 items-center gap-3">
                        <Switch
                          checked={String(values[field.name] ?? "N") === "Y"}
                          onCheckedChange={(checked) => setField(field.name, checked ? "Y" : "N")}
                        />
                        <span className="text-sm text-muted-foreground">
                          {String(values[field.name] ?? "N") === "Y" ? "Yes" : "No"}
                        </span>
                      </div>
                    ) : field.type === "select" ? (
                      <Select
                        value={String(values[field.name] ?? "")}
                        onValueChange={(value) => setField(field.name, value)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue
                            placeholder={`Select ${field.label.toLowerCase()}`}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {field.options?.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : field.type === "date" ? (
                      <DatePicker
                        id={field.name}
                        value={values[field.name] as string | undefined}
                        onChange={(value) => setField(field.name, value)}
                      />
                    ) : (
                      <Input
                        id={field.name}
                        type={
                          field.type === "email"
                            ? "email"
                            : field.type === "number"
                              ? "number"
                              : "text"
                        }
                        value={String(values[field.name] ?? "")}
                        onChange={(event) => setField(field.name, event.target.value)}
                        maxLength={field.maxLength}
                        required={field.required}
                      />
                    )}
                    <FieldDescription>{field.description}</FieldDescription>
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
