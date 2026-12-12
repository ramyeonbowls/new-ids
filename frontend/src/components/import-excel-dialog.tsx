import { useRef, useState, type ChangeEvent } from "react"
import { useMutation } from "@tanstack/react-query"
import { FileSpreadsheetIcon, UploadIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { readExcelFile } from "@/lib/excel"
import { importMasterData } from "@/lib/master-data"

type ImportExcelDialogProps = {
  endpoint: string
  title: string
  onImported: () => void | Promise<void>
}

export function ImportExcelDialog({ endpoint, title, onImported }: ImportExcelDialogProps) {
  const [open, setOpen] = useState(false)
  const [fileName, setFileName] = useState("")
  const [rows, setRows] = useState<Record<string, unknown>[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const importMutation = useMutation({
    mutationFn: () => importMasterData(endpoint, { rows }),
  })

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setFileName(file.name)
    try {
      const parsed = await readExcelFile(file)
      setRows(parsed)
    } catch (cause) {
      setRows([])
      toast.add({
        title: "Could not read Excel file",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  async function handleImport() {
    if (!rows.length) {
      toast.add({
        title: "No data to import",
        description: "Select an Excel file with at least one data row.",
        type: "warning",
      })
      return
    }
    try {
      const result = await importMutation.mutateAsync()
      toast.add({
        title: "Import completed",
        description: `${result.imported} record(s) imported successfully.`,
        type: "success",
      })
      await onImported()
      setOpen(false)
      setFileName("")
      setRows([])
    } catch (cause) {
      toast.add({
        title: "Could not import Excel file",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  const columns = rows[0] ? Object.keys(rows[0]).slice(0, 6) : []

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>
        <UploadIcon data-icon="inline-start" />
        Import
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] max-w-3xl overflow-hidden">
        <DialogHeader>
          <DialogTitle>Import {title}</DialogTitle>
          <DialogDescription>Select an Excel/CSV file and preview the rows before importing.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.xml,.csv"
            className="sr-only"
            onChange={handleFile}
          />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="h-9 w-full justify-start">
            <FileSpreadsheetIcon data-icon="inline-start" />
            {fileName || "Choose Excel file"}
          </Button>
          {rows.length ? (
            <div className="max-h-72 overflow-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    {columns.map((column) => (
                      <TableHead key={column}>{column}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.slice(0, 10).map((row, index) => (
                    <TableRow key={index}>
                      {columns.map((column) => (
                        <TableCell key={column}>{String(row[column] ?? "")}</TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
              No file selected.
            </p>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={() => void handleImport()} disabled={importMutation.isPending || !rows.length}>
            {importMutation.isPending ? "Importing..." : `Import ${rows.length} row(s)`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
