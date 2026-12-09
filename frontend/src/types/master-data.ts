export type ServerPage<T> = {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export type FieldType = "text" | "textarea" | "email" | "date" | "number" | "flag"

export type FieldConfig = {
  name: string
  label: string
  description: string
  type?: FieldType
  required?: boolean
  maxLength?: number
  options?: Array<{ value: string; label: string }>
  placeholder?: string
}

export type FieldGroupConfig = {
  title: string
  fields: FieldConfig[]
}
