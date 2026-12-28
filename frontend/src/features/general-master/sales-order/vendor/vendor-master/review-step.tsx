import { Button } from "@/components/ui/button"

import {
  childTables,
  sections,
  steps,
  type ChildKey,
  type FieldDef,
  type Option,
  type OptionKey,
  type Values,
} from "./fields"

type ReviewStepProps = {
  values: Values
  childRows: Record<ChildKey, Values[]>
  options: Record<OptionKey, Option[]>
  onEdit: (step: number) => void
}

export function ReviewStep({ values, childRows, options, onEdit }: ReviewStepProps) {
  const display = (field: FieldDef, raw: unknown) => {
    const value = String(raw ?? field.fallback ?? "")
    if (!value) return "—"
    return (field.options && options[field.options].find((option) => option.value === value)?.label) || value
  }

  const header = (title: string, step: number) => (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-sm font-semibold">{title}</h2>
      <Button type="button" size="sm" variant="outline" aria-label={`Edit ${steps[step]}`} onClick={() => onEdit(step)}>
        Edit
      </Button>
    </div>
  )

  const list = (fields: FieldDef[], source: Values) => (
    <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {fields.map((field) => (
        <div key={field.name} className="min-w-0 rounded-md bg-muted/40 px-3 py-2">
          <dt className="text-xs text-muted-foreground">{field.label}</dt>
          <dd className="text-sm font-medium break-words">{display(field, source[field.name])}</dd>
        </div>
      ))}
    </dl>
  )

  return (
    <>
      {sections.map((section) => (
        <section key={section.title} className="rounded-lg border p-4">
          {header(section.title, section.step)}
          {list(section.fields, values)}
        </section>
      ))}
      {childTables.map((table) => (
        <section key={table.key} className="rounded-lg border p-4">
          {header(`${table.title} (${childRows[table.key].length})`, table.step)}
          {childRows[table.key].length === 0 ? (
            <p className="text-sm text-muted-foreground">No {table.itemLabel} records.</p>
          ) : (
            <div className="grid gap-3">
              {childRows[table.key].map((row, index) => (
                <div key={index}>{list(table.columns, row)}</div>
              ))}
            </div>
          )}
        </section>
      ))}
    </>
  )
}
