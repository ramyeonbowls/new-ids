import { useCallback, useMemo, useRef, useState, type FormEvent } from "react"
import { confirmDelete } from "@/lib/confirm-delete"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createColumnHelper, type PaginationState, type SortingState } from "@tanstack/react-table"
import { DownloadIcon, EllipsisIcon, FileDownIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react"

import { ServerDataTable } from "@/components/server-data-table"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import {
  createMasterData,
  deleteMasterData,
  exportMasterData,
  importMasterData,
  updateMasterData,
} from "@/lib/master-data"
import { masterListKeyPrefix, masterListOptions } from "@/lib/master-queries"
import { downloadExcel, downloadExcelTemplate, readExcelFile, type ExcelColumn } from "@/lib/excel"
import { toast } from "@/components/ui/toast"
import { ImportExcelDialog } from "@/components/import-excel-dialog"

type RegionRecord = {
  id: string
  rg_region_code: string
  rg_region_desc: string | null
  rg_region_short: string | null
  rg_pin: string | null
}

const excelColumns: ExcelColumn[] = [
  { key: "rg_region_code", header: "rg_region_code" },
  { key: "rg_region_desc", header: "rg_region_desc" },
  { key: "rg_region_short", header: "rg_region_short" },
  { key: "rg_pin", header: "rg_pin" },
]

export function RegionPage() {
  const [search, setSearch] = useState("")
  const [searchDraft, setSearchDraft] = useState("")
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 })
  const [sorting, setSorting] = useState<SortingState>([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<RegionRecord | null>(null)
  const [values, setValues] = useState<Record<string, unknown>>({})
  const fileInputRef = useRef<HTMLInputElement>(null)
  const queryClient = useQueryClient()
  const sort = sorting[0]
  const regionsQuery = useQuery(
    masterListOptions<RegionRecord>({
      endpoint: "regions",
      page: pagination.pageIndex + 1,
      perPage: pagination.pageSize,
      search,
      sort: sort?.id,
      direction: sort ? (sort.desc ? "desc" : "asc") : undefined,
    }),
  )
  const rows = regionsQuery.data?.data ?? []
  const total = regionsQuery.data?.total ?? 0
  const pageCount = regionsQuery.data?.last_page ?? 1
  const loading = regionsQuery.isLoading

  const invalidateRegions = useCallback(
    () => queryClient.invalidateQueries({ queryKey: masterListKeyPrefix("regions") }),
    [queryClient],
  )

  const saveMutation = useMutation({
    mutationFn: (payload: { id?: string; values: Record<string, unknown> }) =>
      payload.id
        ? updateMasterData<Record<string, unknown>>("regions", payload.id, payload.values)
        : createMasterData<Record<string, unknown>>("regions", payload.values),
    onSuccess: async () => {
      await invalidateRegions()
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteMasterData("regions", id),
    onSuccess: async () => {
      await invalidateRegions()
    },
  })

  const openDrawer = useCallback((record: RegionRecord | null = null) => {
    setEditing(record)
    setValues(record ? { ...record } : {})
    setDrawerOpen(true)
  }, [])

  const removeRegion = useCallback(
    async (record: RegionRecord) => {
      if (!(await confirmDelete("Delete this region?", "This action cannot be undone."))) return
      try {
        await deleteMutation.mutateAsync(record.id)
        toast.add({ title: "Region deleted", type: "success" })
      } catch (cause) {
        toast.add({
          title: "Could not delete region",
          description: cause instanceof Error ? cause.message : "Please try again.",
          type: "error",
        })
      }
    },
    [deleteMutation],
  )

  const columnHelper = useMemo(() => createColumnHelper<RegionRecord>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor("rg_region_code", {
        header: "Region Code",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("rg_region_desc", { header: "Description" }),
      columnHelper.accessor("rg_region_short", { header: "Short Name" }),
      columnHelper.accessor("rg_pin", { header: "PIN" }),
      columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Row actions" />}>
              <EllipsisIcon data-icon="inline" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => openDrawer(row.original)}>
                <PencilIcon data-icon="inline-start" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem className="text-destructive" onClick={() => void removeRegion(row.original)}>
                <Trash2Icon data-icon="inline-start" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      }),
    ],
    [columnHelper, openDrawer, removeRegion],
  )

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      await saveMutation.mutateAsync({ id: editing?.id, values })
      toast.add({ title: editing ? "Region updated" : "Region created", type: "success" })
      setDrawerOpen(false)
    } catch (cause) {
      toast.add({
        title: "Could not save region",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  async function importFile(file: File) {
    try {
      const rows = await readExcelFile(file)
      const result = await importMasterData("regions", { rows })
      toast.add({
        title: "Import completed",
        description: `${result.imported} region(s) imported successfully.`,
        type: "success",
      })
      await invalidateRegions()
    } catch (cause) {
      toast.add({
        title: "Could not import regions",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  async function exportRows() {
    try {
      const result = await exportMasterData<Record<string, unknown>>("regions")
      await downloadExcel(result.data, excelColumns, "regions.xlsx")
    } catch (cause) {
      toast.add({
        title: "Could not export regions",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / SALES ORGANIZATION</p>
          <h1 className="text-2xl font-semibold tracking-tight">Region</h1>
          <p className="text-sm text-muted-foreground">Manage sales regions and reference information.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.xml,.csv"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) void importFile(file)
            }}
          />
          <Button variant="outline" onClick={() => void downloadExcelTemplate(excelColumns, "regions.xlsx")}>
            <FileDownIcon data-icon="inline-start" />
            Template
          </Button>
          <ImportExcelDialog endpoint="regions" title="Regions" onImported={invalidateRegions} />
          <Button variant="outline" onClick={() => void exportRows()}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon data-icon="inline-start" />
            Add region
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground size-4" />
          <Input
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                setPagination((current) => ({ ...current, pageIndex: 0 }))
                setSearch(searchDraft)
              }
            }}
            placeholder="Search regions..."
            className="pl-9"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setPagination((current) => ({ ...current, pageIndex: 0 }))
            setSearch(searchDraft)
          }}
        >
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
          <DrawerHeader className="border-b px-4 py-2">
            <DrawerTitle>{editing ? "Edit Region" : "Create Region"}</DrawerTitle>
            <DrawerDescription>Configure the region code and display information.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <div className="flex flex-col gap-6">
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">Region identity</h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="rg_region_code">Region code *</FieldLabel>
                      <Input
                        id="rg_region_code"
                        value={String(values.rg_region_code ?? "")}
                        onChange={(event) =>
                          setValues((current) => ({ ...current, rg_region_code: event.target.value }))
                        }
                        maxLength={20}
                        required
                      />
                      <FieldDescription>Unique region code used by Entity and Branch records.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="rg_region_desc">Description</FieldLabel>
                      <Input
                        id="rg_region_desc"
                        value={String(values.rg_region_desc ?? "")}
                        onChange={(event) =>
                          setValues((current) => ({ ...current, rg_region_desc: event.target.value }))
                        }
                        maxLength={30}
                      />
                      <FieldDescription>Full regional name or business description.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="rg_region_short">Short name</FieldLabel>
                      <Input
                        id="rg_region_short"
                        value={String(values.rg_region_short ?? "")}
                        onChange={(event) =>
                          setValues((current) => ({ ...current, rg_region_short: event.target.value }))
                        }
                        maxLength={50}
                      />
                      <FieldDescription>Short label used in lists and reports.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="rg_pin">PIN</FieldLabel>
                      <Input
                        id="rg_pin"
                        value={String(values.rg_pin ?? "")}
                        onChange={(event) => setValues((current) => ({ ...current, rg_pin: event.target.value }))}
                        maxLength={25}
                      />
                      <FieldDescription>Optional region PIN or external reference.</FieldDescription>
                    </Field>
                  </FieldGroup>
                </section>
              </div>
            </div>
            <DrawerFooter className="flex-row border-t px-4 py-2">
              <Button type="button" variant="outline" onClick={() => setDrawerOpen(false)} className="flex-auto">
                Cancel
              </Button>
              <Button type="submit" disabled={saveMutation.isPending} className="flex-auto">
                {saveMutation.isPending ? "Saving..." : "Save"}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
