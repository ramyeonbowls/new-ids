export type Values = Record<string, unknown>
export type Options = Record<string, Array<Record<string, string | null>>>

export type FieldDef = {
  name: string
  label: string
  type?: "text" | "number" | "date" | "yn" | "ynInverted" | "select" | "warehouse" | "readonly"
  max?: number
  required?: boolean
  /** Lookup list from the options endpoint. */
  source?: { list: string; value: string; label: string; parents?: Record<string, string> }
  choices?: Array<{ value: string; label: string }>
  /** Fields emptied when this one changes. */
  clears?: string[]
  show?: (values: Values) => boolean
}

export type Section = { title: string; fields: FieldDef[] }

const text = (name: string, label: string, max: number, extra: Partial<FieldDef> = {}): FieldDef => ({
  name,
  label,
  max,
  ...extra,
})
const typed =
  (type: FieldDef["type"]) =>
  (name: string, label: string, extra: Partial<FieldDef> = {}) => ({
    name,
    label,
    type,
    ...extra,
  })
const number = typed("number")
const date = typed("date")
const yn = typed("yn")
const readonly = typed("readonly")
const select = (
  name: string,
  label: string,
  list: string,
  value: string,
  desc: string,
  extra: Partial<FieldDef> & { parents?: Record<string, string> } = {},
): FieldDef => {
  const { parents, ...rest } = extra
  return { name, label, type: "select", source: { list, value, label: desc, parents }, ...rest }
}

const organisation = (prefix: string) => ({
  [`${prefix}region`]: "cm_region",
  [`${prefix}entity`]: "cm_entity",
  [`${prefix}branch`]: "cm_branch",
})
const branchScoped = ["cm_zone_id", "cm_collector_id", "cm_cust_with_wh_code1", "cm_cust_with_wh_code2", "routes"]
const typeLevels = ["cm_cust_type_2", "cm_cust_type_3", "cm_cust_type_4", "cm_cust_type_5"]

const customer = (name: string, label: string, extra: Partial<FieldDef> = {}) =>
  select(name, label, "customers", "cm_cust_code1", "cm_cust_name", extra)

const expedisi = (suffix: string, index: number) =>
  select(`cm_expedisi_code${suffix}`, `Expedisi ${index}`, "expeditions", "em_expedisi_code", "em_expedisi_name")

export const header: Section[] = [
  {
    title: "Identity",
    fields: [
      readonly("cm_cust_code1", "Customer ID (generated)"),
      readonly("cm_cust_code2", "Customer ID 2"),
      readonly("cm_cust_sts", "Status"),
      text("cm_cust_name", "Customer Name", 100, { required: true }),
      text("cm_cust_short_name", "Short Name", 100),
      select("cm_title", "Title", "titles", "ct_cust_title_code", "ct_cust_title"),
      text("cm_cust_barcode_code", "Barcode", 20),
      text("cm_cust_po_cust_code", "PO Cust. Code", 20),
      text("cm_cito", "CITO", 255),
      yn("cm_cust_active_flag", "Active"),
      yn("cm_spc_flag", "Special Flag"),
    ],
  },
  {
    title: "Ship, Bill, and Warehouse",
    fields: [
      {
        name: "cm_cust_ship_and_bill_flag",
        label: "Ship and Bill to Code",
        type: "select",
        choices: [
          { value: "2", label: "Ship and bill to this customer" },
          { value: "0", label: "Bill to another customer" },
          { value: "1", label: "Ship to another customer" },
        ],
        clears: ["cm_bill_to_code1", "cm_ship_to_code1"],
      },
      customer("cm_bill_to_code1", "Bill To Customer", { show: (v) => v.cm_cust_ship_and_bill_flag === "0" }),
      customer("cm_ship_to_code1", "Ship To Customer", { show: (v) => v.cm_cust_ship_and_bill_flag === "1" }),
      yn("cm_flag_ho", "Collect by HO", { clears: ["cm_cust_ho1"] }),
      customer("cm_cust_ho1", "HO Customer", { show: (v) => v.cm_flag_ho === "Y" }),
      yn("cm_cust_with_wh_flag", "With Warehouse"),
      {
        name: "cm_cust_with_wh_code1",
        label: "Warehouse",
        type: "warehouse",
        source: {
          list: "warehouses",
          value: "wh_loc_id1",
          label: "wh_loc_name",
          parents: { wh_region: "cm_region", wh_entity: "cm_entity", wh_branch_id: "cm_branch" },
        },
        show: (v) => v.cm_cust_with_wh_flag === "Y",
      },
    ],
  },
  {
    title: "Organisation and Classification",
    fields: [
      select("cm_region", "Region", "regions", "rg_region_code", "rg_region_desc", {
        required: true,
        clears: ["cm_entity", "cm_branch", ...branchScoped],
      }),
      select("cm_entity", "Entity", "entities", "ge_entity_id", "ge_entity_desc", {
        required: true,
        parents: { ge_region_id: "cm_region" },
        clears: ["cm_branch", ...branchScoped],
      }),
      select("cm_branch", "Branch", "branches", "br_branch_id", "br_branch_desc", {
        required: true,
        parents: { br_region: "cm_region", br_entity: "cm_entity" },
        clears: branchScoped,
      }),
      select("cm_area", "District", "areas", "ac_area_id", "ac_area_desc", { clears: ["cm_wilayah", "cm_rayon"] }),
      select("cm_wilayah", "Beat", "wilayahs", "wc_wilayah_id", "wc_wilayah_desc", {
        parents: { wc_area_id: "cm_area" },
        clears: ["cm_rayon"],
      }),
      select("cm_rayon", "Sub Beat", "rayons", "rc_rayon_id", "rc_rayon_desc", {
        parents: { rc_area_id: "cm_area", rc_wilayah_id: "cm_wilayah" },
      }),
      select("cm_cust_group", "Group Outlet", "groups", "cg_cust_group", "cg_cust_group_desc"),
      select(
        "cm_cust_counter_type",
        "Counter Type",
        "counter_types",
        "cct_cust_counter_type",
        "cct_cust_counter_type_desc",
      ),
      select("cm_cust_class", "Classification", "classes", "cc_cust_class_code", "cc_cust_class_desc"),
      select("cm_cust_catg_code", "Category", "categories", "ctg_cust_type", "ctg_cust_desc"),
      select("cm_zone_id", "Zone", "zones", "zm_zone_id", "zm_zone_desc", { parents: organisation("zm_") }),
      number("cm_cust_lead_time", "Lead Time (days)"),
    ],
  },
  {
    title: "Type Outlet",
    fields: [
      select("cm_cust_type", "Type Outlet", "types", "ct_cust_type", "ct_cust_desc", {
        required: true,
        clears: typeLevels,
      }),
      select("cm_cust_type_2", "Type Outlet Level 2", "types2", "ct2_cust_type_2", "ct2_cust_desc", {
        parents: { ct2_cust_type_1: "cm_cust_type" },
        clears: typeLevels.slice(1),
      }),
      select("cm_cust_type_3", "Type Outlet Level 3", "types3", "ct3_cust_type_3", "ct3_cust_desc", {
        parents: { ct3_cust_type_1: "cm_cust_type", ct3_cust_type_2: "cm_cust_type_2" },
        clears: typeLevels.slice(2),
      }),
      select("cm_cust_type_4", "Type Outlet Level 4", "types4", "ct4_cust_type_4", "ct4_cust_desc", {
        parents: {
          ct4_cust_type_1: "cm_cust_type",
          ct4_cust_type_2: "cm_cust_type_2",
          ct4_cust_type_3: "cm_cust_type_3",
        },
        clears: typeLevels.slice(3),
      }),
      select("cm_cust_type_5", "Type Outlet Level 5", "types5", "ct5_cust_type_5", "ct5_cust_desc", {
        parents: {
          ct5_cust_type_1: "cm_cust_type",
          ct5_cust_type_2: "cm_cust_type_2",
          ct5_cust_type_3: "cm_cust_type_3",
          ct5_cust_type_4: "cm_cust_type_4",
        },
      }),
    ],
  },
]

export const tabs: Array<{ title: string; sections: Section[] }> = [
  {
    title: "Customer Attribute",
    sections: [
      {
        title: "Commercial",
        fields: [
          select("cm_cust_location", "Location", "locations", "cl_cust_location", "cl_cust_location_desc"),
          select("cm_cust_industry", "Industry", "industries", "ci_cust_industry", "ci_cust_industry_desc"),
          select("cm_cust_market_code", "Market Code", "markets", "psr_pasar_id", "psr_long_desc"),
          select("cm_def_price_code", "Price Group", "price_codes", "ipc_code", "ipc_desc"),
          text("cm_def_disc_code", "Disc Group", 10),
          select("cm_cust_top_id", "Term of Payment", "terms", "gmt_term_id", "gmt_description", { required: true }),
          select("cm_cust_currency", "Currency", "currencies", "cc_currency_code", "cc_currency_desc"),
          yn("cm_cust_credit_limit_flag", "Batasan Limit Kredit"),
          number("cm_cust_credit_limit_amt", "Credit Limit", { show: (v) => v.cm_cust_credit_limit_flag === "Y" }),
          date("cm_cust_open_date", "Mulai Usaha"),
          date("cm_cust_register_date", "Register Date"),
          text("cm_cust_pay_type", "Pembayaran Faktur (2 = wajib rekening)", 2),
          text("cm_collected_receipt", "Collected Receipt", 1),
          number("cm_days_collected", "Day Collected"),
          select("cm_collector_id", "Collector", "salesmen", "gms_salesman_id", "gms_salesman_name", {
            parents: organisation("gms_"),
          }),
          yn("cm_flg_additional_disc", "Additional Discount"),
          yn("cm_materai", "Biaya Materai"),
          yn("cm_cust_reseler_flag", "Reseller"),
          number("cm_tolerance", "Tolerance"),
          number("cm_cash_disc", "Cash Disc (%)"),
          text("cm_id_card_number", "ID Card Number", 25),
          date("cm_cust_birth_date", "Birthday Date"),
          text("cm_rek_bank", "No. Rekening Bank", 30),
          text("cm_rek_bank2", "No. Rekening Bank 2", 30),
          text("cm_rek_bank3", "No. Rekening Bank 3", 30),
        ],
      },
      {
        title: "Balances (read only)",
        fields: [
          readonly("cm_cust_rpp13", "RPP Average"),
          readonly("cm_last_outstanding", "Last Outstanding"),
          readonly("cm_so_comitted_amt", "Committed SO"),
          readonly("cm_ar_saldo_amt", "AR Balance"),
          readonly("cm_cust_first_txn_date", "First Transaction Date"),
          readonly("cm_cust_last_txn_date", "Last Transaction Date"),
          readonly("cm_downpayment_amt", "Downpayment Amount"),
          readonly("cm_downpayment_last", "Downpayment Last"),
        ],
      },
      {
        title: "Downpayment, Pharmacy, and Remarks",
        fields: [
          // Legacy stores "N" when downpayment is used, because collection reads that value.
          typed("ynInverted")("cm_downpayment_use", "Use Downpayment"),
          text("cm_sika", "No. SIKA/SIPA", 20),
          text("cm_pharmacist", "Pharmacist", 100),
          text("cm_pbf", "No. PBF", 20),
          date("cm_pbf_date", "PBF Date"),
          text("cm_remark1", "Remark 1", 100),
          text("cm_remark2", "Remark 2", 100),
          text("cm_remark3", "Remark 3", 100),
        ],
      },
    ],
  },
  {
    title: "Tax",
    sections: [
      {
        title: "Tax Property",
        fields: [
          yn("cm_cust_tax_flaq", "Tax Flag"),
          select("cm_cust_tax_code", "Tax ID", "taxes", "gt_tax_id", "gt_tax_desc"),
          text("cm_cust_tax_number", "Tax Number", 50),
          text("cm_cust_tax_name", "Tax Name", 100),
          text("cm_cust_tax_address1", "Address 1", 200),
          text("cm_cust_tax_address2", "Address 2", 200),
          text("cm_cust_tax_address3", "Address 3", 200),
          text("cm_cust_tax_address4", "Address 4", 200),
          text("cm_cust_tax_zip_code", "Pos Code", 10),
          text("cm_cust_tax_city", "City", 50),
          text("cm_cust_tax_proviency", "Province", 50),
          text("cm_cust_tax_country", "Country", 50),
          text("cm_cust_tax_phone", "Telephone", 50),
          text("cm_cust_tax_fax", "Fax", 50),
          text("cm_bank_group", "Bank Group", 5),
          text("cm_bank_code", "Bank Code", 5),
          text("cm_bank_account", "Account No.", 20),
          yn("cm_flg_pkp", "PKP"),
          text("cm_no_pkp", "No. PKP", 30, { show: (v) => v.cm_flg_pkp === "Y" }),
          date("cm_tgl_pkp", "Tgl. PKP", { show: (v) => v.cm_flg_pkp === "Y" }),
          select("cm_no_tipe_pjk", "Tax Tipe", "tax_types", "gmp_kode", "gmp_desc"),
          text("cm_additional_product_desc", "Additional Product Desc", 100),
        ],
      },
    ],
  },
  {
    title: "Billing Address",
    sections: [
      {
        title: "Billing Address",
        fields: [
          text("cm_bill_name", "Billing Name", 100),
          text("cm_bill_adrress1", "Address 1", 100),
          text("cm_bill_adrress2", "Address 2", 100),
          text("cm_bill_adrress3", "Address 3", 100),
          text("cm_bill_adrress4", "Address 4", 100),
          text("cm_bill_zip_code", "Pos Code", 10),
          text("cm_bill_city", "City", 50),
          text("cm_bill_proviency", "Province", 50),
          text("cm_bill_country", "Country", 50),
          text("cm_bill_phone", "Telephone", 50),
          text("cm_bill_fax", "Fax", 50),
          text("cm_bill_email_name", "Email", 50),
          text("cm_bill_contact_person", "Contact Person", 100),
        ],
      },
    ],
  },
  {
    title: "Delivery Address",
    sections: [
      {
        title: "Delivery Address",
        fields: [
          text("cm_ship_name", "Deliver Name", 100),
          text("cm_ship_address1", "Address 1", 100),
          text("cm_ship_address2", "Address 2", 100),
          text("cm_ship_address3", "Address 3", 100),
          text("cm_ship_address4", "Address 4", 100),
          text("cm_ship_zip_code", "Pos Code", 10),
          text("cm_ship_city", "City", 50),
          text("cm_ship_proviency", "Province", 50),
          text("cm_ship_country", "Country", 50),
          text("cm_ship_phone", "Telephone", 50),
          text("cm_ship_fax", "Fax", 50),
          text("cm_ship_email_name", "Email", 50),
          text("cm_ship_contact_person", "Contact Person", 50),
          text("cm_receiving_time", "Receiving Time", 10),
        ],
      },
    ],
  },
  { title: "Salesman Route", sections: [] },
  {
    title: "Expedisi",
    sections: [{ title: "Expedisi", fields: ["", "_2", "_3", "_4", "_5"].map((s, i) => expedisi(s, i + 1)) }],
  },
  {
    title: "Discount",
    sections: [
      {
        title: "Accelerate Payment",
        fields: [
          yn("cm_pp_flag", "Accelerate Payment"),
          select("cm_cust_pp_top", "Accelerate TOP", "terms", "gmt_term_id", "gmt_description", {
            show: (v) => v.cm_pp_flag === "Y",
          }),
          number("cm_pp_disc", "Accelerate Payment Disc (%)", { show: (v) => v.cm_pp_flag === "Y" }),
        ],
      },
    ],
  },
]

export const defaults: Values = {
  cm_cust_active_flag: "Y",
  cm_cust_ship_and_bill_flag: "2",
  cm_flag_ho: "N",
  cm_cust_with_wh_flag: "N",
  cm_cust_currency: "IDR",
  cm_cust_tax_flaq: "Y",
  cm_materai: "Y",
  cm_downpayment_use: "Y",
  cm_collected_receipt: "1",
  cm_days_collected: 1,
  cm_tolerance: 0,
  cm_cash_disc: 0,
  routes: [],
}
