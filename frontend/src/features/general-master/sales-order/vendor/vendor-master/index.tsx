import { useCallback, useEffect, useMemo, useState } from "react"
import { createColumnHelper, type PaginationState, type SortingState } from "@tanstack/react-table"
import { DownloadIcon, EllipsisIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon, XIcon } from "lucide-react"

import { ServerDataTable } from "@/components/server-data-table"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { confirmDelete } from "@/lib/confirm-delete"
import { downloadExcel, type ExcelColumn } from "@/lib/excel"
import { deleteMasterData, exportMasterData, listMasterData } from "@/lib/master-data"

import type { Row } from "./fields"
import { VendorMasterForm } from "./vendor-master-form"

const excelColumns: ExcelColumn[] = [
  { key: "gvm_vendor_code1", header: "Vendor Code" },
  { key: "gvm_vendor_code2", header: "Vendor Code 2" },
  { key: "gvm_vendor_name", header: "Vendor Name" },
  { key: "gvm_region_id", header: "Region" },
  { key: "gvm_entity_id", header: "Entity" },
  { key: "gvm_branch_id", header: "Branch" },
]

export function VendorMasterPage() {
  const [rows, setRows] = useState<Row[]>([])
  const [total, setTotal] = useState(0)
  const [pageCount, setPageCount] = useState(1)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [searchDraft, setSearchDraft] = useState("")
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })
  const [sorting, setSorting] = useState<SortingState>([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<Row | null>(null)
  // Bumped on every open so the form starts from a clean state.
  const [formKey, setFormKey] = useState(0)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: String(pagination.pageIndex + 1),
        per_page: String(pagination.pageSize),
        search,
      })
      const sort = sorting[0]
      if (sort) {
        params.set("sort", sort.id)
        params.set("direction", sort.desc ? "desc" : "asc")
      }
      const result = await listMasterData<Row>("vendor-masters", params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load vendor masters",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, search, sorting])

  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 0)
    return () => window.clearTimeout(timeout)
  }, [load])

  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setFormKey((key) => key + 1)
    setDrawerOpen(true)
  }, [])

  const applySearch = () => {
    setPagination((current) => ({ ...current, pageIndex: 0 }))
    setSearch(searchDraft)
  }

  const removeRecord = useCallback(
    async (record: Row) => {
      if (!(await confirmDelete("Delete vendor master?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("vendor-masters", record.id)
        toast.add({ title: "Vendor master deleted", type: "success" })
        await load()
      } catch (cause) {
        toast.add({
          title: "Could not delete vendor master",
          description: cause instanceof Error ? cause.message : "Please try again.",
          type: "error",
        })
      }
    },
    [load],
  )

  const columnHelper = useMemo(() => createColumnHelper<Row>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor("gvm_vendor_code1", {
        header: "Vendor Code",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("gvm_vendor_name", { header: "Vendor Name", cell: (info) => info.getValue() || "—" }),
      columnHelper.accessor("gvm_region_id", { header: "Region", cell: (info) => info.getValue() || "—" }),
      columnHelper.accessor("gvm_entity_id", { header: "Entity", cell: (info) => info.getValue() || "—" }),
      columnHelper.accessor("gvm_branch_id", { header: "Branch", cell: (info) => info.getValue() || "—" }),
      columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Row actions" />}>
              <EllipsisIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => openDrawer(row.original)}>
                <PencilIcon />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem className="text-destructive" onClick={() => void removeRecord(row.original)}>
                <Trash2Icon />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      }),
    ],
    [columnHelper, openDrawer, removeRecord],
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SALES ORDER / VENDOR</p>
          <h1 className="text-2xl font-semibold tracking-tight">Vendor Master</h1>
          <p className="text-sm text-muted-foreground">Manage vendor identity, tax, banking, and purchasing data.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={async () => {
              const r = await exportMasterData<Record<string, unknown>>("vendor-masters")
              await downloadExcel(r.data, excelColumns, "vendor-masters.xlsx")
            }}
          >
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add vendor
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") applySearch()
            }}
            placeholder="Search vendors..."
          />
        </div>
        <Button variant="outline" onClick={applySearch}>
          Search
        </Button>
      </div>
      <ServerDataTable
        data={rows}
        columns={columns}
        loading={loading}
        pagination={pagination}
        pageCount={pageCount}
        sorting={sorting}
        total={total}
        onPaginationChange={setPagination}
        onSortingChange={setSorting}
      />
      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} swipeDirection="right">
        <DrawerContent className="!w-full !max-w-full sm:!w-[70vw] sm:!max-w-[70vw] flex h-full flex-col">
          <DrawerHeader className="flex-row items-center justify-between border-b px-4 py-2">
            <div className="flex-auto">
              <DrawerTitle>{editing ? "Edit Vendor Master" : "Create Vendor Master"}</DrawerTitle>
              <DrawerDescription>Complete the vendor information step by step.</DrawerDescription>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Close"
              onClick={() => setDrawerOpen(false)}
            >
              <XIcon />
            </Button>
          </DrawerHeader>
          <VendorMasterForm
            key={formKey}
            record={editing}
            onSaved={() => {
              setDrawerOpen(false)
              void load()
            }}
          />
        </DrawerContent>
      </Drawer>
    </div>
  )
}
