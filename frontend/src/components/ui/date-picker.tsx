"use client"

import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

type DatePickerProps = {
  value?: string | Date | null
  onChange: (value: string) => void
  placeholder?: string
  id?: string
  disabled?: boolean
}

function parseDate(value?: string | Date | null) {
  if (!value) return undefined
  if (value instanceof Date) return value

  const text = String(value).trim()
  if (!text) return undefined

  const isoMatch = text.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/)
  if (isoMatch) {
    const [, year, month, day] = isoMatch
    const date = new Date(Number(year), Number(month) - 1, Number(day))
    return Number.isNaN(date.getTime()) ? undefined : date
  }

  const dmyMatch = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/)
  if (dmyMatch) {
    const [, day, month, year] = dmyMatch
    const date = new Date(Number(year), Number(month) - 1, Number(day))
    return Number.isNaN(date.getTime()) ? undefined : date
  }

  const date = new Date(text)
  return Number.isNaN(date.getTime()) ? undefined : date
}

export function DatePicker({
  value,
  onChange,
  placeholder = "Pick a date",
  id,
  disabled,
}: DatePickerProps) {
  const date = parseDate(value)
  const [open, setOpen] = React.useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            className="w-full justify-start font-normal"
            disabled={disabled}
          />
        }
      >
        <CalendarIcon data-icon="inline-start" />
        {date ? format(date, "PPP") : <span>{placeholder}</span>}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={date}
          defaultMonth={date}
          onSelect={(selected) => {
            if (selected) {
              const year = selected.getFullYear()
              const month = String(selected.getMonth() + 1).padStart(2, "0")
              const day = String(selected.getDate()).padStart(2, "0")
              onChange(`${year}-${month}-${day}`)
              setOpen(false)
            }
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
