export type Values = Record<string, unknown>
export type Option = { value: string; label: string }

export type Row = Values & {
  id: string
  gvm_vendor_code1: string
  gvm_vendor_name: string | null
  gvm_region_id: string | null
  gvm_entity_id: string | null
  gvm_branch_id: string | null
  banks?: Values[]
  products?: Values[]
  guarantees?: Values[]
}

export type OptionKey =
  | "regions"
  | "entities"
  | "branches"
  | "terms"
  | "categories"
  | "classifications"
  | "vendor_types"
  | "taxes"
  | "tax_types"
  | "po_types"
  | "po_return_types"
  | "currencies"
  | "bank_groups"
  | "product_lines"

/** [value column, label column] returned by /vendor-masters/options for each list. */
export const optionColumns: Record<OptionKey, [string, string]> = {
  regions: ["rg_region_code", "rg_region_desc"],
  entities: ["ge_entity_id", "ge_entity_desc"],
  branches: ["br_branch_id", "br_branch_desc"],
  terms: ["gmt_term_id", "gmt_description"],
  categories: ["gvo_vendor_category_code", "gvo_category_desc"],
  classifications: ["gvc_vendor_class_code", "gvc_class_desc"],
  vendor_types: ["gvt_vendor_type_code", "gvt_type_desc"],
  taxes: ["gt_tax_id", "gt_tax_desc"],
  tax_types: ["gmp_kode", "gmp_desc"],
  po_types: ["po_pt_po_type_code", "po_pt_description"],
  po_return_types: ["po_prt_po_type_code", "po_prt_description"],
  currencies: ["cc_currency_code", "cc_currency_desc"],
  bank_groups: ["bg_group_id", "bg_group"],
  product_lines: ["pl_prd_line_code", "pl_prd_line_desc"],
}

export type FieldDef = {
  name: string
  label: string
  type?: "text" | "number" | "select" | "date" | "switch"
  maxLength?: number
  options?: OptionKey
  /** Shown while the value is still null. */
  fallback?: string
}

export type SectionDef = { title: string; step: number; fields: FieldDef[] }

export type ChildKey = "banks" | "guarantees" | "products"

export type ChildDef = {
  key: ChildKey
  title: string
  itemLabel: string
  step: number
  columns: FieldDef[]
  newRow: (vendorCode2: string, count: number) => Values
}

export const steps = ["Main", "Organization", "Tax", "Banking", "Commercial", "Review"]

const text = (label: string, name: string, maxLength?: number): FieldDef => ({ label, name, maxLength })
const num = (label: string, name: string, maxLength?: number): FieldDef => ({ label, name, maxLength, type: "number" })
const select = (label: string, name: string, options: OptionKey): FieldDef => ({
  label,
  name,
  options,
  type: "select",
})

export const sections: SectionDef[] = [
  {
    title: "General Information",
    step: 0,
    fields: [
      text("Vendor ID1", "gvm_vendor_code1", 7),
      text("Vendor ID2", "gvm_vendor_code2", 7),
      text("Short Name", "gvm_vendor_namekey", 8),
      text("Long Name", "gvm_vendor_name", 100),
      { ...text("Status", "gvm_vendor_status", 1), fallback: "Y" },
      text("Language", "gvm_languange", 20),
      text("Remark", "gvm_remark", 100),
    ],
  },
  {
    title: "Address & Contact",
    step: 0,
    fields: [
      text("Address 1", "gvm_vendor_address1", 100),
      text("Address 2", "gvm_vendor_address2", 100),
      text("Address 3", "gvm_vendor_address3", 100),
      text("City", "gvm_city", 30),
      text("Zip Code", "gvm_zip_code", 10),
      text("Country", "gvm_country", 30),
      text("Phone", "gvm_phone", 20),
      text("Fax", "gvm_fax", 20),
      text("Email", "gvm_email", 30),
      text("Contact Person", "gvm_contact_person", 50),
    ],
  },
  {
    title: "Payment & Purchasing",
    step: 0,
    fields: [
      select("Term Code", "gvm_terms_code", "terms"),
      text("Buy / Pay Type", "gvm_buy_pay_code", 1),
      text("Payment Method", "gvm_payment_method", 6),
      text("Pay To 1", "gvm_pay_to_vendor_code1", 7),
      text("Pay To 2", "gvm_pay_to_vendor_code2", 3),
      text("FOB", "gvm_fob", 10),
      num("Vendor Discount %", "gvm_disc_pct", 5),
      num("Vendor Discount Amount", "gvm_disc_amount", 10),
      num("Lead Time", "gvm_lead_time", 5),
      num("Standard DOI", "gvm_standard_doi", 10),
      num("Target DOI", "gvm_target_doi", 10),
    ],
  },
  {
    title: "Credit Limit",
    step: 0,
    fields: [
      { label: "Credit Limit Flag", name: "gvm_credit_limit_flag", type: "switch" },
      num("Credit Limit Amount", "gvm_credit_limit_amt"),
      num("Credit Limit Use", "gvm_credit_limit_use"),
      num("Credit Limit Outstanding", "gvm_credit_limit_outstanding"),
    ],
  },
  {
    title: "Area",
    step: 1,
    fields: [
      select("Region", "gvm_region_id", "regions"),
      select("Entity", "gvm_entity_id", "entities"),
      select("Branch", "gvm_branch_id", "branches"),
    ],
  },
  {
    title: "Category",
    step: 1,
    fields: [
      select("Category", "gvm_category_code", "categories"),
      select("Classification", "gvm_classification_code", "classifications"),
      select("Vendor Type", "gvm_vendor_type", "vendor_types"),
      text("Ship Via", "gvm_ship_via", 10),
    ],
  },
  {
    title: "Tax Identity",
    step: 2,
    fields: [
      text("NPWP", "gvm_tax_number", 50),
      text("Tax ID", "gvm_tax_id", 15),
      text("Tax Name", "gvm_tax_name", 100),
      select("Tax Type", "gvm_no_tipe_pjk", "tax_types"),
      select("Other Tax Code", "gvm_oth_tax_code", "taxes"),
      text("No PKP", "gvm_no_pkp", 30),
      { label: "Tgl Kukuh", name: "gvm_tgl_pkp", type: "date" },
    ],
  },
  {
    title: "Tax Address & Contact",
    step: 2,
    fields: [
      text("Tax Address 1", "gvm_tax_address1", 100),
      text("Tax Address 2", "gvm_tax_address2", 100),
      text("Tax Address 3", "gvm_tax_address3", 100),
      text("Tax Address 4", "gvm_tax_address4", 100),
      text("City", "gvm_tax_city", 50),
      text("Province", "gvm_tax_proviency", 50),
      text("Country", "gvm_tax_country", 50),
      text("Pos Code", "gvm_tax_zip_code", 7),
      text("Telephone", "gvm_tax_phone", 50),
      text("Fax", "gvm_tax_fax", 50),
      text("Tax Email", "gvm_tax_email", 50),
    ],
  },
  {
    title: "Return & Claim",
    step: 4,
    fields: [
      text("Return Term & Cond", "gvm_return_term", 20),
      text("Dana Promo Base Disc", "gvm_dnp_base_disc", 2),
      num("Damage Allowance (%)", "gvm_dmg_allow"),
      text("Claim Promo", "gvm_claim_promo", 30),
    ],
  },
  {
    title: "PO & AP",
    step: 4,
    fields: [
      select("PO Order Type", "gvm_po_type", "po_types"),
      select("PO Return Type (Good)", "gvm_po_retur_type_good", "po_return_types"),
      select("PO Return Type (Hold)", "gvm_po_retur_type_hold", "po_return_types"),
      select("PO Return Type (Bad)", "gvm_po_retur_type_bad", "po_return_types"),
    ],
  },
]

export const childTables: ChildDef[] = [
  {
    key: "banks",
    title: "Bank Accounts",
    itemLabel: "bank",
    step: 3,
    columns: [
      num("Index", "gvm_index"),
      text("Code 2", "gvm_vendor_code2", 7),
      select("Bank Name", "gvm_bank_group", "bank_groups"),
      select("Currency", "gvm_bank_currency", "currencies"),
      text("Account No", "gvm_bank_account_no"),
      text("Address", "gvm_bank_address"),
    ],
    newRow: (vendorCode2, count) => ({ gvm_index: count + 1, gvm_vendor_code2: vendorCode2 }),
  },
  {
    key: "guarantees",
    title: "Bank Guarantees",
    itemLabel: "guarantee",
    step: 3,
    columns: [
      text("Code 2", "vbg_vendor_code2"),
      select("Bank", "vbg_bank_id", "bank_groups"),
      text("Account No", "vbg_account_no"),
      text("Account Name", "vbg_account_name"),
      text("Description", "vbg_desc"),
      { label: "Guarantee Date", name: "vbg_guarantee_date", type: "date" },
      { label: "Due Date", name: "vbg_guarantee_due_date", type: "date" },
      num("Amount", "vbg_guarantee_amt"),
      { label: "Active", name: "vbg_active_flag", type: "switch", fallback: "Y" },
    ],
    newRow: (vendorCode2) => ({ vbg_vendor_code2: vendorCode2, vbg_bank_id: "", vbg_active_flag: "Y" }),
  },
  {
    key: "products",
    title: "Vendor Products",
    itemLabel: "product",
    step: 4,
    columns: [
      text("Code 2", "gvp_vendor_code2", 3),
      select("Product Line", "gvp_prd_master_code", "product_lines"),
      num("Disc %", "gvp_disc_pct"),
      num("Disc Amount", "gvp_disc_amt"),
    ],
    newRow: (vendorCode2) => ({ gvp_vendor_code2: vendorCode2, gvp_prd_master_code: "" }),
  },
]
