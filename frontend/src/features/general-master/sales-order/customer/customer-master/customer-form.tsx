import { PlusIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DatePicker } from "@/components/ui/date-picker"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { OptionCombobox } from "@/components/ui/option-combobox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { YnSwitch } from "@/components/ui/yn-switch"

import type { FieldDef, Options, Section, Values } from "./fields"

export type Route = Record<string, string>

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, i) => ({
  key: `h${i + 1}`,
  label,
  off: "N",
}))
const weeks = [1, 2, 3, 4].map((week) => ({ key: `m${week}`, label: `Week ${week}`, off: "T" }))
const routeFlags = [...days, ...weeks]

function lookup(options: Options, source: NonNullable<FieldDef["source"]>, values: Values) {
  return (options[source.list] ?? []).filter((item) =>
    Object.entries(source.parents ?? {}).every(([column, field]) => item[column] === values[field]),
  )
}

function toOptions(items: Options[string], value: string, label: string) {
  return items.map((item) => ({
    value: String(item[value] ?? ""),
    label: item[label] ? `${item[value]} - ${item[label]}` : String(item[value] ?? ""),
  }))
}

type Props = {
  values: Values
  options: Options
  onChange: (changes: Values) => void
}

function CustomerField({ field, values, options, onChange }: Props & { field: FieldDef }) {
  const { name, source } = field
  const value = String(values[name] ?? "")
  const label = field.required ? `${field.label} *` : field.label
  const set = (next: unknown) =>
    onChange({
      [name]: next,
      ...Object.fromEntries((field.clears ?? []).map((key) => [key, key === "routes" ? [] : null])),
    })

  if (field.type === "yn") return <YnSwitch label={label} value={values[name]} onChange={set} />
  if (field.type === "ynInverted") {
    return (
      <YnSwitch label={label} value={value === "N" ? "Y" : "N"} onChange={(next) => set(next === "Y" ? "N" : "Y")} />
    )
  }

  let control
  if (field.type === "warehouse" && source) {
    const items = lookup(options, source, values)
    control = (
      <OptionCombobox
        value={`${value}|${String(values.cm_cust_with_wh_code2 ?? "")}`}
        options={items.map((item) => ({
          value: `${item.wh_loc_id1}|${item.wh_loc_id2}`,
          label: `${item.wh_loc_id1} / ${item.wh_loc_id2}${item.wh_loc_name ? ` - ${item.wh_loc_name}` : ""}`,
        }))}
        placeholder="Select warehouse"
        onChange={(next) => {
          const [code1 = "", code2 = ""] = next.split("|")
          onChange({ cm_cust_with_wh_code1: code1, cm_cust_with_wh_code2: code2 })
        }}
      />
    )
  } else if (field.type === "select") {
    control = (
      <OptionCombobox
        value={value}
        options={
          field.choices ?? (source ? toOptions(lookup(options, source, values), source.value, source.label) : [])
        }
        placeholder={`Select ${field.label.toLowerCase()}`}
        onChange={set}
      />
    )
  } else if (field.type === "date") {
    control = <DatePicker value={value} onChange={set} />
  } else {
    control = (
      <Input
        id={name}
        type={field.type === "number" ? "number" : "text"}
        min={field.type === "number" ? 0 : undefined}
        step="any"
        value={value}
        maxLength={field.max}
        readOnly={field.type === "readonly"}
        disabled={field.type === "readonly"}
        onChange={(event) => set(event.target.value)}
      />
    )
  }

  return (
    <Field>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      {control}
    </Field>
  )
}

export function CustomerSections({ sections, ...props }: Props & { sections: Section[] }) {
  return sections.map((section) => (
    <section key={section.title} className="rounded-lg border p-4">
      <h2 className="mb-4 text-sm font-semibold">{section.title}</h2>
      <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {section.fields
          .filter((field) => field.show?.(props.values) ?? true)
          .map((field) => (
            <CustomerField key={field.name} field={field} {...props} />
          ))}
      </FieldGroup>
    </section>
  ))
}

export function CustomerRoutes({ values, options, onChange }: Props) {
  const routes = (values.routes ?? []) as Route[]
  const salesmen = toOptions(
    lookup(
      options,
      {
        list: "salesmen",
        value: "gms_salesman_id",
        label: "gms_salesman_name",
        parents: { gms_region: "cm_region", gms_entity: "cm_entity", gms_branch: "cm_branch" },
      },
      values,
    ),
    "gms_salesman_id",
    "gms_salesman_name",
  )
  const update = (index: number, key: string, value: string) =>
    onChange({ routes: routes.map((route, i) => (i === index ? { ...route, [key]: value } : route)) })

  return (
    <section className="rounded-lg border p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Salesman Route</h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!values.cm_branch}
          onClick={() => onChange({ routes: [...routes, { slsno: "" }] })}
        >
          <PlusIcon data-icon="inline-start" />
          Add route
        </Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="min-w-56">Salesman</TableHead>
            {routeFlags.map((flag) => (
              <TableHead key={flag.key}>{flag.label}</TableHead>
            ))}
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {routes.map((route, index) => (
            <TableRow key={index}>
              <TableCell>
                <OptionCombobox
                  value={route.slsno}
                  options={salesmen}
                  placeholder="Select salesman"
                  onChange={(value) => update(index, "slsno", value)}
                />
              </TableCell>
              {routeFlags.map((flag) => (
                <TableCell key={flag.key}>
                  <Checkbox
                    aria-label={flag.label}
                    checked={route[flag.key] === "Y"}
                    onCheckedChange={(checked) => update(index, flag.key, checked ? "Y" : flag.off)}
                  />
                </TableCell>
              ))}
              <TableCell>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Remove route"
                  onClick={() => onChange({ routes: routes.filter((_, i) => i !== index) })}
                >
                  <Trash2Icon />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  )
}
