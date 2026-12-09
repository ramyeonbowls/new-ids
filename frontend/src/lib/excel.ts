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

function buildExcelXml(rows: Array<Record<string, unknown>>, columns: ExcelColumn[]) {
  const headerCells = columns
    .map((column) => `<Cell><Data ss:Type="String">${escapeXml(column.key)}</Data></Cell>`)
    .join("")
  const dataRows = rows
    .map((row) => {
      const cells = columns
        .map((column) => `<Cell><Data ss:Type="String">${escapeXml(row[column.key])}</Data></Cell>`)
        .join("")
      return `<Row>${cells}</Row>`
    })
    .join("")

  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles><Style ss:ID="Header"><Font ss:Bold="1"/></Style></Styles>
 <Worksheet ss:Name="Data"><Table>
 <Row ss:StyleID="Header">${headerCells}</Row>
 ${dataRows}
 </Table></Worksheet>
</Workbook>`
}

export async function downloadExcelTemplate(columns: ExcelColumn[], filename: string) {
  const xml = buildExcelXml([{}], columns)
  downloadBlob(new Blob([xml], { type: "application/vnd.ms-excel" }), filename.replace(/\.xlsx?$/i, ".xls"))
}

export async function downloadExcel(rows: Record<string, unknown>[], columns: ExcelColumn[], filename: string) {
  const xml = buildExcelXml(rows, columns)
  downloadBlob(new Blob([xml], { type: "application/vnd.ms-excel" }), filename.replace(/\.xlsx?$/i, ".xls"))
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
