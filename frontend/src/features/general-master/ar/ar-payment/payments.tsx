import { useCallback, useMemo, useState, type FormEvent } from "react"
import { createColumnHelper } from "@tanstack/react-table"
import { DownloadIcon, PlusIcon } from "lucide-react"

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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { YnSwitch } from "@/components/ui/yn-switch"
import { confirmDelete } from "@/lib/confirm-delete"
import { downloadExcel, type ExcelColumn } from "@/lib/excel"
import { createMasterData, deleteMasterData, exportMasterData, updateMasterData } from "@/lib/master-data"
import { RowActions, SearchBar } from "./list-parts"
import type { FilterRow } from "./types"
import { useMasterList } from "./use-master-list"

type Payment = {
  id: string
  ar_type: string
  pay_id: string
  description: string | null
  pay_default: string | null
  pref_hc: string | null
  from_collection: string | null
  details: FilterRow[]
  updated_at: string | null
  updater: { name: string } | null
}

/** Only asked when creating; the legacy edit form does not expose them. */
const CREATE_FIELDS = [
  ["ar_type", "AR Type", 10, true],
  ["pref_hc", "Pref HC", 5, false],
] as const

const excelColumns: ExcelColumn[] = ["ar_type", "pay_id", "description", "pay_default", "pref_hc", "from_collection"].map(
  (key) => ({ key, header: key }),
)

export function PaymentList() {
  const { load, applySearch, table } = useMasterList<Payment>("ar-payments")
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<Payment | null>(null)
  const [values, setValues] = useState<Record<string, unknown>>({})
  const [details, setDetails] = useState<FilterRow[]>([])
  const [templates, setTemplates] = useState<FilterRow[]>([])
  const [saving, setSaving] = useState(false)

  const openDrawer = useCallback(async (record: Payment | null = null) => {
    try {
      const { data } = await exportMasterData<FilterRow>("ar-payment-templates")
      setTemplates(data)
      setEditing(record)
      setValues(record ? { ...record } : {})
      // A new payment (or one without details yet) starts with every default row.
      setDetails((record?.details.length ? record.details : data).map((row) => ({ ...row })))
      setDrawerOpen(true)
    } catch (cause) {
      toast.add({
        title: "Could not load default rows",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }, [])

  const removeRecord = useCallback(
    async (record: Payment) => {
      if (!(await confirmDelete("Delete AR payment?", `${record.pay_id} and its details will be permanently deleted.`)))
        return
      try {
        await deleteMasterData("ar-payments", record.id)
        toast.add({ title: "AR payment deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete AR payment",
          description: cause instanceof Error ? cause.message : "Please try again.",
          type: "error",
        })
      }
    },
    [load],
  )

  const columnHelper = useMemo(() => createColumnHelper<Payment>(), [])
  const columns = useMemo(
    () => [
      // The legacy list shows this fixed AR type description for every payment.
      columnHelper.display({ id: "ar_type_desc", header: "AR Type", cell: () => "Invoice Payment" }),
      columnHelper.accessor("pay_id", {
        header: "Code",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("description", { header: "Desc" }),
      columnHelper.accessor("pay_default", { header: "Default", cell: (info) => info.getValue() ?? "N" }),
      columnHelper.display({ id: "update_by", header: "Update By", cell: ({ row }) => row.original.updater?.name ?? "-" }),
      columnHelper.display({
        id: "update_date",
        header: "Update Date",
        cell: ({ row }) =>
          row.original.updater && row.original.updated_at
            ? new Date(row.original.updated_at).toLocaleString("id-ID")
            : "-",
      }),
      columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <RowActions onEdit={() => void openDrawer(row.original)} onDelete={() => void removeRecord(row.original)} />
        ),
      }),
    ],
    [columnHelper, openDrawer, removeRecord],
  )

  function setDetail(index: number, name: keyof FilterRow, value: string) {
    setDetails((current) => current.map((row, i) => (i === index ? { ...row, [name]: value } : row)))
  }

  function setField(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      const payload = { ...values, details }
      if (editing) await updateMasterData("ar-payments", editing.id, payload)
      else await createMasterData("ar-payments", payload)
      toast.add({ title: editing ? "AR payment updated" : "AR payment created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save AR payment",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("ar-payments")
      await downloadExcel(result.data, excelColumns, "ar-payments.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export AR payments",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => void exportRows()}>
          <DownloadIcon data-icon="inline-start" />
          Export
        </Button>
        <Button onClick={() => void openDrawer()}>
          <PlusIcon data-icon="inline-start" />
          Add AR payment
        </Button>
      </div>
      <SearchBar placeholder="Search AR payments..." onSearch={applySearch} />
      <ServerDataTable columns={columns} {...table} />

      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} swipeDirection="right">
        <DrawerContent className="!w-full !max-w-full sm:!w-[85vw] sm:!max-w-[85vw] flex h-full flex-col">
          <DrawerHeader className="border-b px-4 py-2">
            <DrawerTitle>{editing ? "Edit AR Payment" : "Create AR Payment"}</DrawerTitle>
            <DrawerDescription>Payment and its filter rows.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid gap-4 md:grid-cols-2">
                {!editing &&
                  CREATE_FIELDS.map(([name, label, maxLength, required]) => (
                    <Field key={name}>
                      <FieldLabel htmlFor={name}>{required ? `${label} *` : label}</FieldLabel>
                      <Input
                        id={name}
                        maxLength={maxLength}
                        required={required}
                        value={String(values[name] ?? "")}
                        onChange={(event) => setField(name, event.target.value)}
                      />
                    </Field>
                  ))}
                <Field>
                  <FieldLabel htmlFor="pay_id">Payment *</FieldLabel>
                  <Input
                    id="pay_id"
                    maxLength={10}
                    required
                    readOnly={editing !== null}
                    value={String(values.pay_id ?? "")}
                    onChange={(event) => setField("pay_id", event.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="description">Description *</FieldLabel>
                  <Input
                    id="description"
                    maxLength={100}
                    required
                    value={String(values.description ?? "")}
                    onChange={(event) => setField("description", event.target.value)}
                  />
                </Field>
                <YnSwitch
                  label="Default Payment"
                  value={values.pay_default}
                  onChange={(value) => setField("pay_default", value)}
                />
                {!editing && (
                  <YnSwitch
                    label="From Collection"
                    value={values.from_collection}
                    onChange={(value) => setField("from_collection", value)}
                  />
                )}
              </FieldGroup>

              {details.length === 0 ? (
                <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                  No details. Add default rows in the Default Details tab first.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Seq</TableHead>
                      <TableHead>Filter Desc</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Required</TableHead>
                      <TableHead>Show</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {details.map((row, index) => (
                      <TableRow key={row.filter_id}>
                        <TableCell>{row.seq}</TableCell>
                        <TableCell>
                          {templates.find((template) => template.filter_id === row.filter_id)?.title}
                        </TableCell>
                        <TableCell>
                          <Input
                            maxLength={100}
                            aria-label={`Title ${row.filter_id}`}
                            value={row.title ?? ""}
                            onChange={(event) => setDetail(index, "title", event.target.value)}
                          />
                        </TableCell>
                        {(["required", "show"] as const).map((name) => (
                          <TableCell key={name}>
                            <div className="flex items-center gap-2">
                              <Switch
                                aria-label={`${name} ${row.filter_id}`}
                                checked={row[name] === "Y"}
                                onCheckedChange={(checked) => setDetail(index, name, checked ? "Y" : "N")}
                              />
                              <span className="text-sm text-muted-foreground">{row[name] === "Y" ? "Yes" : "No"}</span>
                            </div>
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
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
