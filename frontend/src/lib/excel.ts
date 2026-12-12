import JSZip from "jszip"

export type ExcelColumn = {
  key: string
  header: string
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

function escapeXml(value: unknown) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;")
}

function normalizeFilename(filename: string) {
  return filename.replace(/\.xls(?:x)?$/i, ".xlsx")
}

function excelCellReference(columnIndex: number, rowIndex: number) {
  let column = ""
  let index = columnIndex + 1
  while (index > 0) {
    const remainder = (index - 1) % 26
    column = String.fromCharCode(65 + remainder) + column
    index = Math.floor((index - 1) / 26)
  }
  return `${column}${rowIndex}`
}

function inlineStringCell(value: unknown, columnIndex: number, rowIndex: number) {
  return `<c r="${excelCellReference(columnIndex, rowIndex)}" t="inlineStr"><is><t>${escapeXml(value)}</t></is></c>`
}

async function buildXlsx(rows: Array<Record<string, unknown>>, columns: ExcelColumn[]) {
  const sheetRows = [
    `<row r="1">${columns.map((column, index) => inlineStringCell(column.key, index, 1)).join("")}</row>`,
    ...rows.map(
      (row, rowIndex) =>
        `<row r="${rowIndex + 2}">${columns
          .map((column, columnIndex) => inlineStringCell(row[column.key] ?? "", columnIndex, rowIndex + 2))
          .join("")}</row>`,
    ),
  ].join("")

  const zip = new JSZip()
  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`,
  )
  zip.folder("_rels")?.file(
    ".rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`,
  )
  zip.folder("xl")?.file(
    "workbook.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Data" sheetId="1" r:id="rId1"/></sheets>
</workbook>`,
  )
  zip
    .folder("xl")
    ?.folder("_rels")
    ?.file(
      "workbook.xml.rels",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
</Relationships>`,
    )
  zip
    .folder("xl")
    ?.folder("worksheets")
    ?.file(
      "sheet1.xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>${sheetRows}</sheetData>
</worksheet>`,
    )

  return zip.generateAsync({
    type: "blob",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  })
}

export async function downloadExcelTemplate(columns: ExcelColumn[], filename: string) {
  const blob = await buildXlsx([{}], columns)
  downloadBlob(blob, normalizeFilename(filename))
}

export async function downloadExcel(rows: Record<string, unknown>[], columns: ExcelColumn[], filename: string) {
  const blob = await buildXlsx(rows, columns)
  downloadBlob(blob, normalizeFilename(filename))
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let value = ""
  let quoted = false
  for (let index = 0; index < text.length; index++) {
    const character = text[index]
    if (character === '"' && quoted && text[index + 1] === '"') {
      value += '"'
      index++
    } else if (character === '"') {
      quoted = !quoted
    } else if (character === "," && !quoted) {
      row.push(value)
      value = ""
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && text[index + 1] === "\n") index++
      row.push(value)
      if (row.some((cell) => cell !== "")) rows.push(row)
      row = []
      value = ""
    } else {
      value += character
    }
  }
  if (value !== "" || row.length) {
    row.push(value)
    if (row.some((cell) => cell !== "")) rows.push(row)
  }
  return rows
}

export async function readExcelFile(file: File): Promise<Record<string, unknown>[]> {
  const signature = new Uint8Array(await file.slice(0, 4).arrayBuffer())
  if (signature[0] === 0x50 && signature[1] === 0x4b) {
    const zip = await JSZip.loadAsync(await file.arrayBuffer())
    const sheet = await zip.file("xl/worksheets/sheet1.xml")?.async("text")
    if (!sheet) return []

    const sharedStrings: string[] = []
    const sharedStringsXml = await zip.file("xl/sharedStrings.xml")?.async("text")
    if (sharedStringsXml) {
      const sharedDocument = new DOMParser().parseFromString(sharedStringsXml, "application/xml")
      Array.from(sharedDocument.getElementsByTagName("si")).forEach((item) => {
        sharedStrings.push(
          Array.from(item.getElementsByTagName("t"))
            .map((node) => node.textContent ?? "")
            .join(""),
        )
      })
    }

    const document = new DOMParser().parseFromString(sheet, "application/xml")
    const rows = Array.from(document.getElementsByTagName("row"))
    if (rows.length === 0) return []

    const getCellValue = (cell: Element) => {
      const type = cell.getAttribute("t")
      if (type === "inlineStr") {
        return Array.from(cell.getElementsByTagName("t"))
          .map((node) => node.textContent ?? "")
          .join("")
      }
      const raw = cell.getElementsByTagName("v")[0]?.textContent?.trim() ?? ""
      if (type === "s") return sharedStrings[Number(raw)] ?? ""
      return raw
    }

    const firstCells = Array.from(rows[0].getElementsByTagName("c"))
    const headers = firstCells.map((cell) => String(getCellValue(cell)).trim())
    return rows
      .slice(1)
      .map((row) => {
        const values: Record<string, unknown> = {}
        Array.from(row.getElementsByTagName("c")).forEach((cell, index) => {
          const header = headers[index]
          if (header) values[header] = getCellValue(cell)
        })
        return values
      })
      .filter((values) => Object.values(values).some((value) => value !== ""))
  }

  const text = await file.text()
  if (text.includes("<?mso-application") || text.includes("<Workbook")) {
    const document = new DOMParser().parseFromString(text, "application/xml")
    const headerRow = document.getElementsByTagName("Row")[0]
    const headers = Array.from(headerRow?.getElementsByTagName("Data") ?? []).map(
      (cell) => cell.textContent?.trim() ?? "",
    )
    const result: Record<string, unknown>[] = []
    const rows = Array.from(document.getElementsByTagName("Row")).slice(1)
    rows.forEach((row) => {
      const cells = Array.from(row.getElementsByTagName("Data")).map((cell) => cell.textContent?.trim() ?? "")
      const values: Record<string, unknown> = {}
      headers.forEach((header, index) => {
        if (header) values[header] = cells[index] ?? ""
      })
      if (Object.values(values).some((value) => value !== "")) result.push(values)
    })
    return result
  }

  const parsed = parseCsv(text)
  if (parsed.length < 2) return []
  const headers = parsed[0].map((header) => header.trim())
  return parsed
    .slice(1)
    .map((cells) => {
      const values: Record<string, unknown> = {}
      headers.forEach((header, index) => {
        if (header) values[header] = cells[index]?.trim() ?? ""
      })
      return values
    })
    .filter((values) => Object.values(values).some((value) => value !== ""))
}
