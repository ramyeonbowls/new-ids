"use client"

import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

export type ComboboxOption = {
  value: string
  label: string
}

export function OptionCombobox({
  value,
  options,
  placeholder,
  onChange,
  disabled,
}: {
  value?: string | null
  options: ComboboxOption[]
  placeholder: string
  onChange: (value: string) => void
  disabled?: boolean
}) {
  const selected = options.find((option) => option.value === String(value ?? "")) ?? null

  return (
    <Combobox
      value={selected}
      onValueChange={(nextValue) => onChange(nextValue?.value ?? "")}
      itemToStringLabel={(item) => item?.label ?? ""}
      items={options}
      disabled={disabled}
    >
      <ComboboxInput placeholder={placeholder} showTrigger showClear={false} />
      <ComboboxContent>
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          <ComboboxCollection>
            {(item) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxCollection>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
