"use client"

import * as React from "react"

import { OptionCombobox, type ComboboxOption } from "@/components/ui/option-combobox"
import { Switch } from "@/components/ui/switch"

type SelectProps = {
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string | null, eventDetails?: unknown) => void
  disabled?: boolean
  children?: React.ReactNode
  className?: string
}

function reactNodeToString(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(reactNodeToString).join("")
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return reactNodeToString(node.props.children)
  }
  return ""
}

function collectOptions(node: React.ReactNode, options: ComboboxOption[]) {
  React.Children.forEach(node, (child) => {
    if (!React.isValidElement<{ value?: string; children?: React.ReactNode }>(child)) return

    if (child.type === SelectItem) {
      const value = child.props.value
      if (value !== undefined && value !== null) {
        options.push({
          value: String(value),
          label: reactNodeToString(child.props.children).trim() || String(value),
        })
      }
      return
    }

    if (child.props.children) collectOptions(child.props.children, options)
  })
}

function collectPlaceholder(node: React.ReactNode): string | undefined {
  let placeholder: string | undefined

  React.Children.forEach(node, (child) => {
    if (placeholder || !React.isValidElement<{ placeholder?: string; children?: React.ReactNode }>(child)) return
    if (child.type === SelectValue && typeof child.props.placeholder === "string") {
      placeholder = child.props.placeholder
      return
    }
    if (child.props.children) placeholder = collectPlaceholder(child.props.children)
  })

  return placeholder
}

function Select({
  value,
  onValueChange,
  disabled,
  children,
  className,
}: SelectProps) {
  const options: ComboboxOption[] = []
  collectOptions(children, options)
  const placeholder = collectPlaceholder(children) ?? "Select value"
  const values = options.map((option) => option.value)
  const isYesNo = values.length === 2 && values.includes("Y") && values.includes("N")
  const isDebitCredit = values.length === 2 && values.includes("D") && values.includes("C")

  if (isYesNo) {
    const checked = String(value ?? "N") === "Y"
    return (
      <div className={className ?? "flex h-9 items-center gap-3"}>
        <Switch
          disabled={disabled}
          checked={checked}
          onCheckedChange={(nextChecked) => onValueChange?.(nextChecked ? "Y" : "N")}
        />
        <span className="text-sm text-muted-foreground">{checked ? "Y - Yes" : "N - No"}</span>
      </div>
    )
  }

  if (isDebitCredit) {
    const checked = String(value ?? "D") === "C"
    return (
      <div className={className ?? "flex h-9 items-center gap-3"}>
        <Switch
          disabled={disabled}
          checked={checked}
          onCheckedChange={(nextChecked) => onValueChange?.(nextChecked ? "C" : "D")}
        />
        <span className="text-sm text-muted-foreground">{checked ? "C - Credit" : "D - Debit"}</span>
      </div>
    )
  }

  return (
    <OptionCombobox
      value={value}
      options={options}
      placeholder={placeholder}
      onChange={(nextValue) => onValueChange?.(nextValue)}
      disabled={disabled}
    />
  )
}

function SelectGroup({ children }: { children?: React.ReactNode; className?: string }) {
  return <>{children}</>
}

function SelectValue({ placeholder }: { placeholder?: string; className?: string }) {
  return <>{placeholder ?? null}</>
}

function SelectTrigger({ children }: { children?: React.ReactNode; className?: string; size?: "sm" | "default"; [key: string]: unknown }) {
  return <>{children}</>
}

function SelectContent({ children }: { children?: React.ReactNode; className?: string; [key: string]: unknown }) {
  return <>{children}</>
}

function SelectItem({
  children,
}: {
  value: string
  children?: React.ReactNode
  className?: string
  [key: string]: unknown
}) {
  return <>{children}</>
}

function SelectLabel({ children }: { children?: React.ReactNode; className?: string }) {
  return <>{children}</>
}

function SelectSeparator() {
  return null
}

function SelectScrollUpButton({ children }: { children?: React.ReactNode }) {
  return <>{children}</>
}

function SelectScrollDownButton({ children }: { children?: React.ReactNode }) {
  return <>{children}</>
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
