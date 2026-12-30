export type Option = { value: string; label: string | null; code2?: string }

export type Options = Record<string, Option[]>

export type Item = { prmb_product_code: string; prmb_prd_bundling_qty: string | number }

export type Values = Record<string, unknown> & { items?: Item[] }

export type Row = Values & {
  id: string
  prm_prd_master_code: string
  prm_prd_short_desc: string | null
  prm_vendor_code1: string | null
  prmd1_line?: string | null
  vendor_name: string | null
  prm_prd_active_flag: string | null
}

export type FieldDef = {
  name: string
  label: string
  type?: "select" | "switch" | "number"
  options?: string
  choices?: Option[]
  maxLength?: number
  required?: boolean
  fallback?: string
}

export const levels = Array.from({ length: 11 }, (_, index) => index + 2)

export const hierarchyFields: FieldDef[] = [
  { name: "prm_vendor_code1", label: "Vendor", type: "select", options: "vendors", required: true },
  { name: "prmd1_line", label: "Product Line", type: "select", options: "lines", required: true },
  ...levels.map((level): FieldDef => ({
    name: `prmd1_level${level}`,
    label: `Product Level ${level}`,
    type: "select",
    options: `level${level}`,
  })),
]

const reportNames = [1, 2, 3, 4, 5].map((number): FieldDef => ({
  name: `prm_report_name${number}`,
  label: `Report Name ${number}`,
  maxLength: 50,
}))

export const productSections: { title: string; fields: FieldDef[] }[] = [
  {
    title: "Product",
    fields: [
      { name: "prm_prd_master_code", label: "Prd. Master Code", maxLength: 20, required: true },
      { name: "prm_prd_long_desc", label: "Description", maxLength: 100, required: true },
      { name: "prm_prd_short_desc", label: "Short Description", maxLength: 50, required: true },
      { name: "prm_prd_grade", label: "Grade", maxLength: 5, fallback: "0" },
      { name: "prm_prd_size", label: "Size", type: "number", maxLength: 5, fallback: "0" },
      { name: "prm_min_item", label: "Item", type: "number", maxLength: 3, fallback: "0" },
      { name: "prm_prd_status", label: "Product Status", maxLength: 1 },
      { name: "prm_prd_collor_code", label: "Color Code", maxLength: 5 },
      { name: "prm_prd_model_code", label: "Model Code", type: "select", options: "models" },
      { name: "prm_prd_tax_code", label: "Tax Code", type: "select", options: "taxes", required: true },
      { name: "prm_prd_oth_tax_code", label: "Other Tax Code", type: "select", options: "taxes" },
      { name: "prm_top", label: "Product TOP", type: "select", options: "terms" },
      { name: "prm_pack_size", label: "Pack Size", type: "select", options: "packSizes" },
      { name: "prm_pack_type", label: "Pack Type", type: "select", options: "packTypes" },
      { name: "prm_season", label: "Season", type: "select", options: "seasons" },
      { name: "prm_unit_weight_gr", label: "Weight (gr)", type: "number", fallback: "0" },
      { name: "prm_unit_volume_cm3", label: "Volume (cm3)", type: "number", fallback: "0" },
      { name: "prm_unit_volume_lt", label: "Volume (ml)", type: "number", fallback: "0" },
      {
        name: "prm_flag_relaunch",
        label: "Flag Relaunch",
        type: "select",
        choices: [
          { value: "N", label: "None" },
          { value: "P", label: "Parent" },
          { value: "C", label: "Child" },
        ],
        fallback: "N",
      },
      { name: "prm_parent_code", label: "Parent Code", maxLength: 20 },
      { name: "prm_timely_payment", label: "Timely Payment Flag", type: "switch" },
      { name: "prm_flag_bundling", label: "Product Bundling", type: "switch" },
    ],
  },
  { title: "Report Names", fields: reportNames },
]

export const stockFields: FieldDef[] = [
  { name: "prm_barcode", label: "Barcode", maxLength: 20, fallback: "0" },
  { name: "prm_safety_stock_qty", label: "Safety Stock (pcs)", type: "number", maxLength: 9, fallback: "0" },
  { name: "prm_max_stock_qty", label: "Max. Stock (pcs)", type: "number", maxLength: 9, fallback: "0" },
  { name: "prm_min_stock_qty", label: "Min. Stock (pcs)", type: "number", maxLength: 9, fallback: "0" },
  { name: "prm_min_rem_sled", label: "Remaining SLED", maxLength: 3, fallback: "0" },
  {
    name: "prm_period_ind",
    label: "Period Indicator",
    type: "select",
    choices: [
      { value: "D", label: "Day" },
      { value: "M", label: "Month" },
    ],
  },
  { name: "prm_ob_formula", label: "Rumusan OB", maxLength: 1 },
  { name: "prm_ob_round_flag", label: "OB Round", type: "switch" },
  { name: "prm_prd_cust_flag", label: "Customer", type: "switch" },
  { name: "prm_prd_promo_flag", label: "Promo", type: "switch" },
  { name: "prm_batch_flaq", label: "Batch", type: "switch" },
  { name: "prm_non_stock_flag", label: "Non Stock Item", type: "switch" },
  { name: "prm_prd_active_flag", label: "Active Flag", type: "switch" },
]

export const excelKeys = [
  ...hierarchyFields.map((field) => field.name),
  "prm_vendor_code2",
  ...productSections.flatMap((section) => section.fields.map((field) => field.name)),
  ...[1, 2, 3, 4, 5].flatMap((unit) => [
    `prm_prd_um_${unit}`,
    ...(unit > 1 ? [`prm_conversion_${unit}`] : []),
    `prm_fillable_um${unit}_flag`,
  ]),
  ...stockFields.map((field) => field.name),
]
