import { useEffect, useState, type FormEvent } from "react"
import { PlusIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DrawerFooter } from "@/components/ui/drawer"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { OptionCombobox } from "@/components/ui/option-combobox"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { createMasterData, updateMasterData } from "@/lib/master-data"

import {
  hierarchyFields,
  levels,
  productSections,
  stockFields,
  type FieldDef,
  type Item,
  type Option,
  type Options,
  type Row,
  type Values,
} from "./fields"

const toOptions = (options: Option[] = []) =>
  options.map(({ value, label }) => ({ value, label: label ? `${value} - ${label}` : value }))

const newProduct: Values = { prm_fillable_um2_flag: "Y", items: [] }

export function ProductForm({
  record,
  onSaved,
  onCancel,
}: {
  record: Row | null
  onSaved: () => void
  onCancel: () => void
}) {
  const [values, setValues] = useState<Values>(() => ({ ...(record ?? newProduct) }))
  const [options, setOptions] = useState<Options>({})
  const [tab, setTab] = useState("product")
  const [saving, setSaving] = useState(false)
  const items = values.items ?? []
  const bundling = values.prm_flag_bundling === "Y"
  const activeTab = tab === "bundling" && !bundling ? "product" : tab

  // The level options depend on the chosen line and parent levels.
  const hierarchyQuery = new URLSearchParams(
    ["prmd1_line", ...levels.map((level) => `prmd1_level${level}`)].map((name) => [name, String(values[name] ?? "")]),
  ).toString()

  useEffect(() => {
    const controller = new AbortController()
    async function loadOptions() {
      try {
        const token = sessionStorage.getItem("ids.auth.token")
        const response = await fetch(`/api/product-masters/options?${hierarchyQuery}`, {
          headers: { Accept: "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          signal: controller.signal,
        })
        const data = await response.json()
        if (!response.ok) throw new Error(data.message ?? "Please try again.")
        setOptions(data)
      } catch (cause) {
        if (controller.signal.aborted) return
        toast.add({
          title: "Could not load product options",
          description: cause instanceof Error ? cause.message : "Please try again.",
          type: "error",
        })
      }
    }
    void loadOptions()
    return () => controller.abort()
  }, [hierarchyQuery])

  function setField(name: string, value: string) {
    setValues((current) => {
      const next: Values = { ...current, [name]: value }
      if (name === "prm_vendor_code1") {
        next.prm_vendor_code2 = options.vendors?.find((vendor) => vendor.value === value)?.code2 ?? ""
      }
      // Changing the line or a level clears everything below it.
      const changed = name === "prmd1_line" ? 1 : Number(name.match(/^prmd1_level(\d+)$/)?.[1] ?? 0)
      if (changed) levels.filter((level) => level > changed).forEach((level) => (next[`prmd1_level${level}`] = ""))
      const unit = name.match(/^prm_prd_um_([2-5])$/)?.[1]
      if (unit && !value) next[`prm_conversion_${unit}`] = "1"
      return next
    })
  }

  const setItem = (index: number, change: Partial<Item>) =>
    setValues((current) => ({
      ...current,
      items: (current.items ?? []).map((item, i) => (i === index ? { ...item, ...change } : item)),
    }))

  function isDisabled(name: string) {
    if (name === "prm_prd_master_code") return Boolean(record)
    if (name === "prm_parent_code") return values.prm_flag_relaunch !== "C"
    const level = Number(name.match(/^prmd1_level(\d+)$/)?.[1] ?? 0)
    if (level) return !values[level === 2 ? "prmd1_line" : `prmd1_level${level - 1}`]
    return false
  }

  function control(field: FieldDef) {
    const value = String(values[field.name] ?? field.fallback ?? "")
    if (field.type === "select") {
      return (
        <OptionCombobox
          value={value}
          options={field.choices ? toOptions(field.choices) : toOptions(options[field.options ?? ""])}
          placeholder={`Select ${field.label.toLowerCase()}`}
          onChange={(next) => setField(field.name, next)}
          disabled={isDisabled(field.name)}
        />
      )
    }
    if (field.type === "switch") {
      return (
        <Switch
          aria-label={field.label}
          checked={value === "Y"}
          onCheckedChange={(checked) => setField(field.name, checked ? "Y" : "N")}
        />
      )
    }
    return (
      <Input
        aria-label={field.label}
        inputMode={field.type === "number" ? "decimal" : undefined}
        value={value}
        maxLength={field.maxLength}
        disabled={isDisabled(field.name)}
        onChange={(event) => setField(field.name, event.target.value)}
      />
    )
  }

  const section = (title: string, fields: FieldDef[]) => (
    <section key={title} className="rounded-lg border p-4">
      <h2 className="mb-4 text-sm font-semibold">{title}</h2>
      <FieldGroup className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {fields.map((field) => (
          <Field key={field.name}>
            <FieldLabel>
              {field.label}
              {field.required ? " *" : ""}
            </FieldLabel>
            {control(field)}
          </Field>
        ))}
      </FieldGroup>
    </section>
  )

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      if (record) await updateMasterData("product-masters", record.id, values)
      else await createMasterData("product-masters", values)
      toast.add({ title: record ? "Product updated" : "Product created", type: "success" })
      onSaved()
    } catch (cause) {
      toast.add({
        title: "Could not save product",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  const tabs = [
    { key: "product", label: "Product" },
    { key: "stock", label: "Barcode & Stock Info" },
    ...(bundling ? [{ key: "bundling", label: "Product Bundling" }] : []),
  ]

  return (
    <form onSubmit={(event) => void submit(event)} className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto p-5">
        <div className="grid gap-5">
          {section("Vendor & Product Hierarchy", hierarchyFields)}

          <div className="flex flex-wrap gap-2 border-b pb-2" role="tablist">
            {tabs.map((item) => (
              <Button
                key={item.key}
                type="button"
                role="tab"
                size="sm"
                aria-selected={activeTab === item.key}
                variant={activeTab === item.key ? "default" : "ghost"}
                onClick={() => setTab(item.key)}
              >
                {item.label}
              </Button>
            ))}
          </div>

          {activeTab === "product" && (
            <>
              {productSections.map((item) => section(item.title, item.fields))}
              <section className="rounded-lg border p-4">
                <h2 className="mb-4 text-sm font-semibold">Unit of Measure</h2>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Level</TableHead>
                      <TableHead>UOM</TableHead>
                      <TableHead>Conversion</TableHead>
                      <TableHead>Fillable</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[1, 2, 3, 4, 5].map((unit) => (
                      <TableRow key={unit}>
                        <TableCell>
                          {unit}
                          {unit === 1 ? " *" : ""}
                        </TableCell>
                        <TableCell className="min-w-48">
                          {control({
                            name: `prm_prd_um_${unit}`,
                            label: `UOM ${unit}`,
                            type: "select",
                            options: "uoms",
                          })}
                        </TableCell>
                        <TableCell>
                          {unit > 1 && (
                            <Input
                              aria-label={`Conversion ${unit}`}
                              inputMode="decimal"
                              maxLength={unit < 4 ? 6 : 3}
                              value={String(values[`prm_conversion_${unit}`] ?? "1")}
                              disabled={!values[`prm_prd_um_${unit}`]}
                              onChange={(event) => setField(`prm_conversion_${unit}`, event.target.value)}
                            />
                          )}
                        </TableCell>
                        <TableCell>
                          {control({ name: `prm_fillable_um${unit}_flag`, label: `Fillable ${unit}`, type: "switch" })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </section>
            </>
          )}

          {activeTab === "stock" && section("Barcode & Stock Info", stockFields)}

          {activeTab === "bundling" && (
            <section className="rounded-lg border p-4">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold">Product Bundling</h2>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setValues((current) => ({
                      ...current,
                      items: [...(current.items ?? []), { prmb_product_code: "", prmb_prd_bundling_qty: "" }],
                    }))
                  }
                >
                  <PlusIcon data-icon="inline-start" />
                  Add item
                </Button>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product Code</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell className="min-w-64">
                        <OptionCombobox
                          value={item.prmb_product_code}
                          options={toOptions(options.products?.filter((p) => p.value !== values.prm_prd_master_code))}
                          placeholder="Select product"
                          onChange={(value) => setItem(index, { prmb_product_code: value })}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          aria-label="Qty"
                          inputMode="decimal"
                          value={String(item.prmb_prd_bundling_qty)}
                          onChange={(event) => setItem(index, { prmb_prd_bundling_qty: event.target.value })}
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          aria-label="Remove item"
                          onClick={() =>
                            setValues((current) => ({
                              ...current,
                              items: (current.items ?? []).filter((_, i) => i !== index),
                            }))
                          }
                        >
                          <Trash2Icon data-icon="inline" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </section>
          )}
        </div>
      </div>

      <DrawerFooter className="flex-row border-t px-4 py-2">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-auto">
          Cancel
        </Button>
        <Button type="submit" disabled={saving} className="flex-auto">
          {saving ? "Saving..." : "Save"}
        </Button>
      </DrawerFooter>
    </form>
  )
}
