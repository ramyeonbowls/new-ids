import { PlusIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

import { FieldControl } from "./field-control"
import type { ChildDef, Option, OptionKey, Values } from "./fields"

type ChildTableProps = {
  table: ChildDef
  rows: Values[]
  options: Record<OptionKey, Option[]>
  vendorCode2: string
  onChange: (rows: Values[]) => void
}

export function ChildTable({ table, rows, options, vendorCode2, onChange }: ChildTableProps) {
  return (
    <section className="rounded-lg border p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">{table.title}</h2>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onChange([...rows, table.newRow(vendorCode2, rows.length)])}
        >
          <PlusIcon data-icon="inline-start" />
          Add {table.itemLabel}
        </Button>
      </div>
      {rows.length === 0 ? (
        <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
          No {table.itemLabel} records.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              {table.columns.map((column) => (
                <TableHead key={column.name}>{column.label}</TableHead>
              ))}
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, index) => (
              <TableRow key={index}>
                {table.columns.map((column) => (
                  <TableCell key={column.name} className={column.type === "switch" ? undefined : "min-w-36"}>
                    <FieldControl
                      field={column}
                      value={row[column.name]}
                      options={column.options && options[column.options]}
                      onChange={(value) =>
                        onChange(rows.map((item, i) => (i === index ? { ...item, [column.name]: value } : item)))
                      }
                    />
                  </TableCell>
                ))}
                <TableCell>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove ${table.itemLabel}`}
                    onClick={() => onChange(rows.filter((_, i) => i !== index))}
                  >
                    <Trash2Icon />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  )
}
