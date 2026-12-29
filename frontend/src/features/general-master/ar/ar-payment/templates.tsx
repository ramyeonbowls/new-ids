import { useCallback, useMemo, useState, type FormEvent } from "react"
import { createColumnHelper } from "@tanstack/react-table"
import { PlusIcon } from "lucide-react"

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
import { toast } from "@/components/ui/toast"
import { confirmDelete } from "@/lib/confirm-delete"
import { createMasterData, deleteMasterData, updateMasterData } from "@/lib/master-data"
import { RowActions, SearchBar } from "./list-parts"
import { FLAGS, TEXT_FIELDS, type FilterRow } from "./types"
import { useMasterList } from "./use-master-list"

type Template = FilterRow & { id: string }

export function TemplateList() {
  const { load, applySearch, table } = useMasterList<Template>("ar-payment-templates")
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<Template | null>(null)
  const [values, setValues] = useState<Record<string, unknown>>({})
  const [saving, setSaving] = useState(false)

  const openDrawer = useCallback((record: Template | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : {})
    setDrawerOpen(true)
  }, [])

  const removeRecord = useCallback(
    async (record: Template) => {
      if (!(await confirmDelete("Delete default row?", `${record.filter_id} will be permanently deleted.`))) return
      try {
        await deleteMasterData("ar-payment-templates", record.id)
        toast.add({ title: "Default row deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete default row",
          description: cause instanceof Error ? cause.message : "Please try again.",
          type: "error",
        })
      }
    },
    [load],
  )

  const columnHelper = useMemo(() => createColumnHelper<Template>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor("filter_id", {
        header: "Filter ID",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("type", { header: "Type" }),
      columnHelper.accessor("title", { header: "Title" }),
      columnHelper.accessor("seq", { header: "Seq" }),
      columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <RowActions onEdit={() => openDrawer(row.original)} onDelete={() => void removeRecord(row.original)} />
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
      if (editing) await updateMasterData("ar-payment-templates", editing.id, values)
      else await createMasterData("ar-payment-templates", values)
      toast.add({ title: editing ? "Default row updated" : "Default row created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (cause) {
      toast.add({
        title: "Could not save default row",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={() => openDrawer()}>
          <PlusIcon data-icon="inline-start" />
          Add default row
        </Button>
      </div>
      <SearchBar placeholder="Search default rows..." onSearch={applySearch} />
      <ServerDataTable columns={columns} {...table} />

      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} swipeDirection="right">
        <DrawerContent className="!w-full !max-w-full sm:!w-[70vw] sm:!max-w-[70vw] flex h-full flex-col">
          <DrawerHeader className="border-b px-4 py-2">
            <DrawerTitle>{editing ? "Edit Default Row" : "Create Default Row"}</DrawerTitle>
            <DrawerDescription>Loaded automatically into every new AR Payment.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FieldGroup className="grid gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="filter_id">Filter ID *</FieldLabel>
                  <Input
                    id="filter_id"
                    maxLength={20}
                    required
                    value={String(values.filter_id ?? "")}
                    onChange={(event) => setField("filter_id", event.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="seq">Seq</FieldLabel>
                  <Input
                    id="seq"
                    type="number"
                    min={0}
                    value={String(values.seq ?? "")}
                    onChange={(event) => setField("seq", event.target.value)}
                  />
                </Field>
                {TEXT_FIELDS.map(([name, label, maxLength]) => (
                  <Field key={name}>
                    <FieldLabel htmlFor={name}>{label}</FieldLabel>
                    <Input
                      id={name}
                      maxLength={maxLength}
                      value={String(values[name] ?? "")}
                      onChange={(event) => setField(name, event.target.value)}
                    />
                  </Field>
                ))}
                {FLAGS.map(([name, label]) => (
                  <Field key={name}>
                    <FieldLabel htmlFor={name}>{label}</FieldLabel>
                    <Switch
                      id={name}
                      checked={values[name] === "Y"}
                      onCheckedChange={(checked) => setField(name, checked ? "Y" : "N")}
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
