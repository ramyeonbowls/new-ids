import { Field, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

export function DcSwitch({
  label,
  value,
  onChange,
}: {
  label: string
  value: unknown
  onChange: (value: string) => void
}) {
  const checked = String(value ?? "D") === "C"

  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <div className="flex h-9 items-center gap-3">
        <Switch checked={checked} onCheckedChange={(nextChecked) => onChange(nextChecked ? "C" : "D")} />
        <span className="text-sm text-muted-foreground">{checked ? "C - Credit" : "D - Debit"}</span>
      </div>
    </Field>
  )
}
