import { useCallback, useEffect, useState, type FormEvent } from "react"
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DrawerFooter } from "@/components/ui/drawer"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { toast } from "@/components/ui/toast"
import { createMasterData, updateMasterData } from "@/lib/master-data"

import { ChildTable } from "./child-table"
import { FieldControl } from "./field-control"
import {
  childTables,
  optionColumns,
  sections,
  steps,
  type ChildKey,
  type FieldDef,
  type Option,
  type OptionKey,
  type Row,
  type Values,
} from "./fields"
import { ReviewStep } from "./review-step"

const optionKeys = Object.keys(optionColumns) as OptionKey[]
const emptyOptions = Object.fromEntries(optionKeys.map((key) => [key, []])) as unknown as Record<OptionKey, Option[]>
const lastStep = steps.length - 1

const newVendor: Values = {
  gvm_vendor_code2: "00",
  gvm_vendor_status: "Y",
  gvm_hold_payment: "N",
  gvm_buy_pay_code: "N",
  gvm_credit_limit_flag: "N",
  gvm_one_active_pr: "Y",
  gvm_val_gurantee: 0,
}

export function VendorMasterForm({ record, onSaved }: { record: Row | null; onSaved: () => void }) {
  const [values, setValues] = useState<Values>(() => ({ ...(record ?? newVendor) }))
  const [childRows, setChildRows] = useState<Record<ChildKey, Values[]>>(() => ({
    banks: record?.banks?.map((bank) => ({ ...bank })) ?? [],
    guarantees: record?.guarantees?.map((guarantee) => ({ ...guarantee })) ?? [],
    products: record?.products?.map((product) => ({ ...product })) ?? [],
  }))
  const [options, setOptions] = useState(emptyOptions)
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)

  const loadOptions = useCallback(async (region = "", entity = "", branch = "") => {
    const params = new URLSearchParams()
    if (region) params.set("region", region)
    if (entity) params.set("entity", entity)
    if (branch) params.set("branch", branch)
    const token = sessionStorage.getItem("ids.auth.token")
    try {
      const response = await fetch(`/api/vendor-masters/options?${params}`, {
        headers: { Accept: "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message ?? "Could not load vendor options.")
      setOptions(
        Object.fromEntries(
          optionKeys.map((key) => {
            const [value, label] = optionColumns[key]
            const items: Values[] = Array.isArray(data[key]) ? data[key] : []
            return [
              key,
              items.map((item) => ({
                value: String(item[value]),
                label: item[label] ? `${String(item[value])} - ${String(item[label])}` : String(item[value]),
              })),
            ]
          }),
        ) as Record<OptionKey, Option[]>,
      )
    } catch (cause) {
      toast.add({
        title: "Could not load vendor options",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }, [])

  useEffect(() => {
    const timeout = window.setTimeout(
      () => void loadOptions(record?.gvm_region_id ?? "", record?.gvm_entity_id ?? "", record?.gvm_branch_id ?? ""),
      0,
    )
    return () => window.clearTimeout(timeout)
  }, [loadOptions, record])

  function setField(field: FieldDef, raw: string) {
    const value = field.type === "number" && raw !== "" ? Number(raw) : raw
    const next: Values = { ...values, [field.name]: value }
    // Area fields cascade: changing a parent clears its children and reloads the options.
    if (field.name === "gvm_region_id") Object.assign(next, { gvm_entity_id: "", gvm_branch_id: "" })
    if (field.name === "gvm_entity_id") next.gvm_branch_id = ""
    setValues(next)
    if (["gvm_region_id", "gvm_entity_id", "gvm_branch_id"].includes(field.name)) {
      void loadOptions(
        String(next.gvm_region_id ?? ""),
        String(next.gvm_entity_id ?? ""),
        String(next.gvm_branch_id ?? ""),
      )
    }
  }

  const isDisabled = (name: string) =>
    (name === "gvm_entity_id" && !values.gvm_region_id) || (name === "gvm_branch_id" && !values.gvm_entity_id)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step < lastStep) {
      setStep(step + 1)
      return
    }
    if (!values.gvm_vendor_code1) {
      toast.add({ title: "Vendor Code 1 required", type: "validation" })
      return
    }
    setSaving(true)
    try {
      const payload = { ...values, ...childRows }
      if (record) await updateMasterData("vendor-masters", record.id, payload)
      else await createMasterData("vendor-masters", payload)
      toast.add({ title: record ? "Vendor master updated" : "Vendor master created", type: "success" })
      onSaved()
    } catch (cause) {
      toast.add({
        title: "Could not save vendor master",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="flex min-h-0 flex-1 flex-col">
      <div className="border-b px-5 py-3">
        <p className="mb-2 text-xs text-muted-foreground">
          Step {step + 1} of {steps.length} · <span className="font-medium text-foreground">{steps[step]}</span>
        </p>
        <div className="flex gap-1.5" aria-hidden>
          {steps.map((label, index) => (
            <div key={label} className={`h-1.5 flex-1 rounded-full ${index <= step ? "bg-primary" : "bg-muted"}`} />
          ))}
        </div>
      </div>

      <div key={step} className="flex-1 overflow-y-auto p-5">
        <div className="grid gap-5">
          {sections
            .filter((section) => section.step === step)
            .map((section) => (
              <section key={section.title} className="rounded-lg border p-4">
                <h2 className="mb-4 text-sm font-semibold">{section.title}</h2>
                <FieldGroup className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {section.fields.map((field) => (
                    <Field key={field.name}>
                      <FieldLabel>{field.label}</FieldLabel>
                      <FieldControl
                        field={field}
                        value={values[field.name]}
                        options={field.options && options[field.options]}
                        disabled={isDisabled(field.name)}
                        onChange={(value) => setField(field, value)}
                      />
                    </Field>
                  ))}
                </FieldGroup>
              </section>
            ))}
          {childTables
            .filter((table) => table.step === step)
            .map((table) => (
              <ChildTable
                key={table.key}
                table={table}
                rows={childRows[table.key]}
                options={options}
                vendorCode2={String(values.gvm_vendor_code2 ?? "00")}
                onChange={(rows) => setChildRows((current) => ({ ...current, [table.key]: rows }))}
              />
            ))}
          {step === lastStep && <ReviewStep values={values} childRows={childRows} options={options} onEdit={setStep} />}
        </div>
      </div>

      <DrawerFooter className="flex-row justify-between border-t px-4 py-3">
        <div>
          {step > 0 && (
            <Button type="button" variant="outline" onClick={() => setStep(step - 1)}>
              <ChevronLeftIcon data-icon="inline-start" />
              Back
            </Button>
          )}
        </div>
        {/* Distinct keys keep the Next click from submitting the form once the button turns into Save. */}
        {step < lastStep ? (
          <Button key="next" type="button" onClick={() => setStep(step + 1)}>
            Next
            <ChevronRightIcon data-icon="inline-end" />
          </Button>
        ) : (
          <Button key="save" type="submit" disabled={saving}>
            <CheckIcon data-icon="inline-start" />
            {saving ? "Saving..." : record ? "Update" : "Save"}
          </Button>
        )}
      </DrawerFooter>
    </form>
  )
}
