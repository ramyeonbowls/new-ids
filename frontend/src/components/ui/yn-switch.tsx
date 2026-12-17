import { Field, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

export function YnSwitch({
  label,
  value,
  onChange,
}: {
  label: string
  value: unknown
  onChange: (value: string) => void
}) {
  const checked = String(value ?? "N") === "Y"

  return (
    <Field className="flex flex-col gap-0">
      <FieldLabel>{label}</FieldLabel>
      <div className="flex h-9 items-center gap-3">
        <Switch checked={checked} onCheckedChange={(nextChecked) => onChange(nextChecked ? "Y" : "N")} />
        <span className="text-sm text-muted-foreground">{checked ? "Y - Yes" : "N - No"}</span>
      </div>
    </Field>
  )
}
