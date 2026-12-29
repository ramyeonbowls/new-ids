export const FLAGS = [
  ["required", "Required"],
  ["show", "Show"],
  ["readonly", "Readonly"],
  ["search", "Search"],
] as const

export const TEXT_FIELDS = [
  ["type", "Type", 10],
  ["title", "Title", 100],
  ["input_id", "Input ID", 100],
  ["parameter_1", "Parameter 1", 255],
  ["parameter_2", "Parameter 2", 255],
] as const

export type FilterRow = {
  filter_id: string
  type: string | null
  title: string | null
  input_id: string | null
  seq: number | string | null
  required: string | null
  show: string | null
  readonly: string | null
  search: string | null
  parameter_1: string | null
  parameter_2: string | null
  parameter_3?: string | null
}
