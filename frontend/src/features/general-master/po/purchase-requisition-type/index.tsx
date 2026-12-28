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
import { YnSwitch } from "@/components/ui/yn-switch"
import { Switch } from "@/components/ui/switch"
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
  prt_id: string
  prt_desc: string
  prt_purchase_type: "Y" | "N" | null
  prt_top: string | null
  prt_disc_onpay: "Y" | "N" | null
  prt_edit_greater: "Y" | "N" | null
  prt_edit_less: "Y" | "N" | null
  prt_duedate_appr: number | null
  prt_flag_reason: "Y" | "N" | null
  prt_flag_soref: "Y" | "N" | null
  prt_flag_uom: "Y" | "N" | null
  prt_flag_product: "Y" | "N" | null
  prt_flag_generate: "Y" | "N" | null
  prt_prref: "Y" | "N" | null
  prt_br_pr: "Y" | "N" | null
  prt_prd_pod: "Y" | "N" | null
  prt_interface_to_po: "Y" | "N" | null
  prt_pr_uom: "1" | "2" | "3" | "4" | "5" | null
  prt_po_no_based_on_pr_branch: "Y" | "N" | null
}

const excelColumns: ExcelColumn[] = [
  { key: "prt_id", header: "prt_id" },
  { key: "prt_desc", header: "prt_desc" },
  { key: "prt_purchase_type", header: "prt_purchase_type" },
  { key: "prt_top", header: "prt_top" },
  { key: "prt_disc_onpay", header: "prt_disc_onpay" },
  { key: "prt_edit_greater", header: "prt_edit_greater" },
  { key: "prt_edit_less", header: "prt_edit_less" },
  { key: "prt_duedate_appr", header: "prt_duedate_appr" },
  { key: "prt_flag_reason", header: "prt_flag_reason" },
  { key: "prt_flag_soref", header: "prt_flag_soref" },
  { key: "prt_flag_uom", header: "prt_flag_uom" },
  { key: "prt_flag_product", header: "prt_flag_product" },
  { key: "prt_flag_generate", header: "prt_flag_generate" },
  { key: "prt_prref", header: "prt_prref" },
  { key: "prt_br_pr", header: "prt_br_pr" },
  { key: "prt_prd_pod", header: "prt_prd_pod" },
  { key: "prt_interface_to_po", header: "prt_interface_to_po" },
  { key: "prt_pr_uom", header: "prt_pr_uom" },
  { key: "prt_po_no_based_on_pr_branch", header: "prt_po_no_based_on_pr_branch" },
]

export function PurchaseRequisitionTypePage() {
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
      const result = await listMasterData<Row>("po-purchase-requisition-types", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load purchase requisition types",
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

  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(
      record
        ? { ...record }
        : {
            prt_purchase_type: "Y",
            prt_disc_onpay: "N",
            prt_edit_greater: "N",
            prt_edit_less: "N",
            prt_flag_reason: "N",
            prt_flag_soref: "N",
            prt_flag_uom: "N",
            prt_flag_product: "N",
            prt_flag_generate: "N",
            prt_prref: "N",
            prt_br_pr: "N",
            prt_prd_pod: "N",
            prt_interface_to_po: "Y",
            prt_pr_uom: "1",
            prt_po_no_based_on_pr_branch: "N",
          },
    )
    setDrawerOpen(true)
  }, [])

  const removeRecord = useCallback(
    async (record: Row) => {
      if (
        !(await confirmDelete(
          "Delete purchase requisition type?",
          `${record.prt_id} will be permanently deleted. This action cannot be undone.`,
        ))
      )
        return
      try {
        await deleteMasterData("po-purchase-requisition-types", record.id)
        toast.add({ title: "Purchase requisition type deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete purchase requisition type",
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
      columnHelper.accessor("prt_id", {
        header: "Purchase Requitistion Code",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("prt_desc", { header: "Purchase Requitistion Description" }),
      columnHelper.accessor("prt_purchase_type", {
        header: "Purchase Type",
        cell: (info) => (info.getValue() === "Y" ? "Order" : info.getValue() === "N" ? "Return" : "-"),
      }),
      columnHelper.accessor("prt_top", { header: "TOP" }),
      columnHelper.accessor("prt_interface_to_po", { header: "Interface PO" }),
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
      if (editing) await updateMasterData("po-purchase-requisition-types", editing.id, values)
      else await createMasterData("po-purchase-requisition-types", values)
      toast.add({
        title: editing ? "Purchase requisition type updated" : "Purchase requisition type created",
        type: "success",
      })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save purchase requisition type",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("po-purchase-requisition-types")
      await downloadExcel(result.data, excelColumns, "po-purchase-requisition-types.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export purchase requisition types",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / PO MASTER</p>
          <h1 className="text-2xl font-semibold tracking-tight">Purchase Requisition Type</h1>
          <p className="text-sm text-muted-foreground">Configure purchase requisition behavior and document rules.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => void downloadExcelTemplate(excelColumns, "po-purchase-requisition-types.xlsx")}
          >
            <FileDownIcon />
            Template
          </Button>
          <ImportExcelDialog
            endpoint="po-purchase-requisition-types"
            title="Purchase Requisition Types"
            onImported={load}
          />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon />
            Add requisition type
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
            placeholder="Search purchase requisition types..."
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
          <DrawerHeader className="border-b px-4 py-3">
            <DrawerTitle>{editing ? "Edit Purchase Requisition Type" : "Create Purchase Requisition Type"}</DrawerTitle>
            <DrawerDescription>Configure requisition identity and processing flags.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <div className="flex flex-col gap-6">
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Purchase Requisition Information</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="prt_id">Purchase Requitistion Code *</FieldLabel>
                      <Input
                        id="prt_id"
                        value={String(values.prt_id ?? "")}
                        onChange={(event) => setField("prt_id", event.target.value)}
                        maxLength={10}
                        required
                      />
                      <FieldDescription>Unique code. Maximum 10 characters.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="prt_desc">Purchase Requitistion Description *</FieldLabel>
                      <Input
                        id="prt_desc"
                        value={String(values.prt_desc ?? "")}
                        onChange={(event) => setField("prt_desc", event.target.value)}
                        maxLength={50}
                        required
                      />
                      <FieldDescription>Maximum 50 characters.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel>Purchase Type</FieldLabel>
                      <div className="flex h-9 items-center gap-3">
                        <Switch
                          checked={String(values.prt_purchase_type ?? "Y") === "Y"}
                          onCheckedChange={(checked) => setField("prt_purchase_type", checked ? "Y" : "N")}
                        />
                        <span className="text-sm text-muted-foreground">
                          {String(values.prt_purchase_type ?? "Y") === "Y" ? "Y - Order" : "N - Return"}
                        </span>
                      </div>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="prt_duedate_appr">Purchase Requitistion Due Date to Approve</FieldLabel>
                      <Input
                        id="prt_duedate_appr"
                        type="number"
                        min={0}
                        value={String(values.prt_duedate_appr ?? "")}
                        onChange={(event) => setField("prt_duedate_appr", event.target.value)}
                      />
                      <FieldDescription>Approval period in days.</FieldDescription>
                    </Field>
                  </FieldGroup>
                </section>

                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Purchase Requisition Rules</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <YnSwitch
                      label="Purchase Requitistion Split By TOP"
                      value={values.prt_top}
                      onChange={(value) => setField("prt_top", value)}
                    />
                    <YnSwitch
                      label="Purchase Requitistion Split By Disc Timely Payment"
                      value={values.prt_disc_onpay}
                      onChange={(value) => setField("prt_disc_onpay", value)}
                    />
                    <YnSwitch
                      label="Purchase Requitistion Adjust Greater"
                      value={values.prt_edit_greater}
                      onChange={(value) => setField("prt_edit_greater", value)}
                    />
                    <YnSwitch
                      label="Purchase Requitistion Adjust Less"
                      value={values.prt_edit_less}
                      onChange={(value) => setField("prt_edit_less", value)}
                    />
                    <Field>
                      <FieldLabel>Purchase Requitistion Default UOM</FieldLabel>
                      <OptionCombobox
                        value={String(values.prt_pr_uom ?? "")}
                        options={[
                          { value: "1", label: "UOM 1" },
                          { value: "2", label: "UOM 2" },
                          { value: "3", label: "UOM 3" },
                          { value: "4", label: "UOM 4" },
                          { value: "5", label: "UOM 5" },
                        ]}
                        placeholder="Select default UOM"
                        onChange={(value) => setField("prt_pr_uom", value)}
                      />
                    </Field>
                  </FieldGroup>
                </section>

                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Purchase Requisition Flags</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <YnSwitch
                      label="Reason Flag"
                      value={values.prt_flag_reason}
                      onChange={(value) => setField("prt_flag_reason", value)}
                    />
                    <YnSwitch
                      label="Flag SO Reference"
                      value={values.prt_flag_soref}
                      onChange={(value) => setField("prt_flag_soref", value)}
                    />
                    <YnSwitch
                      label="Flag PR Reference"
                      value={values.prt_prref}
                      onChange={(value) => setField("prt_prref", value)}
                    />
                    <YnSwitch
                      label="Edit Base UOM"
                      value={values.prt_flag_uom}
                      onChange={(value) => setField("prt_flag_uom", value)}
                    />
                    <YnSwitch
                      label="Add Search Product"
                      value={values.prt_flag_product}
                      onChange={(value) => setField("prt_flag_product", value)}
                    />
                    <YnSwitch
                      label="Generate Product"
                      value={values.prt_flag_generate}
                      onChange={(value) => setField("prt_flag_generate", value)}
                    />
                    <YnSwitch
                      label="Set PO Branch same With PR"
                      value={values.prt_br_pr}
                      onChange={(value) => setField("prt_br_pr", value)}
                    />
                    <YnSwitch
                      label="Interface To PO"
                      value={values.prt_interface_to_po}
                      onChange={(value) => setField("prt_interface_to_po", value)}
                    />
                    <YnSwitch
                      label="PR Date as PO Date"
                      value={values.prt_prd_pod}
                      onChange={(value) => setField("prt_prd_pod", value)}
                    />
                    <YnSwitch
                      label="PO Number Based on PR Branch"
                      value={values.prt_po_no_based_on_pr_branch}
                      onChange={(value) => setField("prt_po_no_based_on_pr_branch", value)}
                    />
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
