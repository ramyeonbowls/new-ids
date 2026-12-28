import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { OptionCombobox } from "@/components/ui/option-combobox"
import { Switch } from "@/components/ui/switch"

import type { FieldDef, Option } from "./fields"

type FieldControlProps = {
  field: FieldDef
  value: unknown
  options?: Option[]
  disabled?: boolean
  onChange: (value: string) => void
}

export function FieldControl({ field, value, options = [], disabled, onChange }: FieldControlProps) {
  const current = String(value ?? field.fallback ?? "")

  if (field.type === "select") {
    return (
      <OptionCombobox
        value={current}
        options={options}
        placeholder={`Select ${field.label.toLowerCase()}`}
        onChange={onChange}
        disabled={disabled}
      />
    )
  }
  if (field.type === "date") {
    return <DatePicker value={current} onChange={onChange} placeholder="Pick date" />
  }
  if (field.type === "switch") {
    return (
      <Switch
        aria-label={field.label}
        checked={current === "Y"}
        onCheckedChange={(checked) => onChange(checked ? "Y" : "N")}
      />
    )
  }
  return (
    <Input
      aria-label={field.label}
      type={field.type ?? "text"}
      value={current}
      maxLength={field.maxLength}
      onChange={(event) => onChange(event.target.value)}
    />
  )
}
