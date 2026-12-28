import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { createColumnHelper, type PaginationState, type SortingState } from "@tanstack/react-table"
import { DownloadIcon, EllipsisIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react"
import { ServerDataTable } from "@/components/server-data-table"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { confirmDelete } from "@/lib/confirm-delete"
import { downloadExcel, type ExcelColumn } from "@/lib/excel"
import {
  createMasterData,
  deleteMasterData,
  exportMasterData,
  listMasterData,
  updateMasterData,
} from "@/lib/master-data"

type Detail = {
  gmpd_seq_no: string
  gmpd_prefix: string | null
  gmpd_amt_to: number | string | null
  gmpd_amt_from: number | string | null
}
type Row = {
  id: string
  gmp_kode: string
  gmp_desc: string | null
  gmp_flag_use: "Y" | "N" | null
  gmp_flag_group_sls: "Y" | "N" | null
  gmp_flag_group_cndn: "Y" | "N" | null
  gmp_flag_group_sample: "Y" | "N" | null
  gmp_flag_exclude_ppn: "Y" | "N" | null
  details?: Detail[]
}
const excelColumns: ExcelColumn[] = [
  { key: "gmp_kode", header: "gmp_kode" },
  { key: "gmp_desc", header: "gmp_desc" },
  { key: "gmp_flag_use", header: "gmp_flag_use" },
]

export function TaxTypePage() {
  const [rows, setRows] = useState<Row[]>([]),
    [total, setTotal] = useState(0),
    [pageCount, setPageCount] = useState(1),
    [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(""),
    [searchDraft, setSearchDraft] = useState(""),
    [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 }),
    [sorting, setSorting] = useState<SortingState>([])
  const [drawerOpen, setDrawerOpen] = useState(false),
    [editing, setEditing] = useState<Row | null>(null),
    [values, setValues] = useState<Record<string, unknown>>({}),
    [details, setDetails] = useState<Detail[]>([]),
    [saving, setSaving] = useState(false)
  const load = useCallback(async () => {
    setLoading(true)
    try {
      const p = new URLSearchParams({
        page: String(pagination.pageIndex + 1),
        per_page: String(pagination.pageSize),
        search,
      })
      const s = sorting[0]
      if (s) {
        p.set("sort", s.id)
        p.set("direction", s.desc ? "desc" : "asc")
      }
      const r = await listMasterData<Row>("tax-types", p)
      setRows(r.data)
      setTotal(r.total)
      setPageCount(r.last_page)
    } catch (c) {
      toast.add({
        title: "Could not load tax types",
        description: c instanceof Error ? c.message : "Please try again.",
        type: "error",
      })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, search, sorting])
  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0)
    return () => window.clearTimeout(t)
  }, [load])
  const openDrawer = useCallback((record: Row | null = null) => {
    setEditing(record)
    setValues(
      record
        ? { ...record }
        : {
            gmp_flag_use: "Y",
            gmp_flag_group_sls: "N",
            gmp_flag_group_cndn: "N",
            gmp_flag_group_sample: "N",
            gmp_flag_exclude_ppn: "N",
          },
    )
    setDetails(record?.details?.map((d) => ({ ...d })) ?? [])
    setDrawerOpen(true)
  }, [])
  const removeRecord = useCallback(
    async (record: Row) => {
      if (!(await confirmDelete("Delete tax type?", "This action cannot be undone."))) return
      try {
        await deleteMasterData("tax-types", record.id)
        toast.add({ title: "Tax type deleted", type: "success" })
        await load()
      } catch (c) {
        toast.add({
          title: "Could not delete tax type",
          description: c instanceof Error ? c.message : "Please try again.",
          type: "error",
        })
      }
    },
    [load],
  )
  const columnHelper = useMemo(() => createColumnHelper<Row>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor("gmp_kode", {
        header: "Code",
        cell: (i) => <span className="font-medium">{i.getValue()}</span>,
      }),
      columnHelper.accessor("gmp_desc", { header: "Description" }),
      columnHelper.accessor("gmp_flag_use", { header: "Use", cell: (i) => i.getValue() ?? "N" }),
      columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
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
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const seq = details.map((d) => d.gmpd_seq_no).filter(Boolean)
    if (details.some((d) => !d.gmpd_seq_no) || new Set(seq).size !== seq.length) {
      toast.add({
        title: details.some((d) => !d.gmpd_seq_no) ? "Select all sequences" : "Duplicate sequence",
        description: "Sequence number must be filled and unique.",
        type: "validation",
      })
      return
    }
    setSaving(true)
    try {
      const payload = { ...values, details }
      if (editing) await updateMasterData("tax-types", editing.id, payload)
      else await createMasterData("tax-types", payload)
      toast.add({ title: editing ? "Tax type updated" : "Tax type created", type: "success" })
      setDrawerOpen(false)
      await load()
    } catch (c) {
      toast.add({
        title: "Could not save tax type",
        description: c instanceof Error ? c.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }
  function setField(n: string, v: unknown) {
    setValues((c) => ({ ...c, [n]: v }))
  }
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / TAX MASTER</p>
          <h1 className="text-2xl font-semibold">Parameter Tipe Tax</h1>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={async () => {
              const r = await exportMasterData<Record<string, unknown>>("tax-types")
              await downloadExcel(r.data, excelColumns, "tax-types.xlsx")
            }}
          >
            <DownloadIcon />
            Export
          </Button>
          <Button onClick={() => openDrawer()}>
            <PlusIcon />
            Add tax type
          </Button>
        </div>
      </div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setPagination((p) => ({ ...p, pageIndex: 0 }))
                setSearch(searchDraft)
              }
            }}
            placeholder="Search tax types..."
          />
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setPagination((p) => ({ ...p, pageIndex: 0 }))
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
        <DrawerContent className="!w-full sm:!w-[70vw] h-full">
          <DrawerHeader className="border-b">
            <DrawerTitle>{editing ? "Edit Parameter Tipe Tax" : "Create Parameter Tipe Tax"}</DrawerTitle>
            <DrawerDescription>Tax type and prefix details.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto p-5">
              <div className="grid gap-5 xl:grid-cols-2">
                <section className="rounded-lg border p-4">
                  <h2 className="mb-4 text-sm font-semibold">Main</h2>
                  <FieldGroup className="grid gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel>Code *</FieldLabel>
                      <Input
                        value={String(values.gmp_kode ?? "")}
                        onChange={(e) => setField("gmp_kode", e.target.value)}
                        maxLength={20}
                        required
                      />
                    </Field>
                    <Field>
                      <FieldLabel>Description</FieldLabel>
                      <Input
                        value={String(values.gmp_desc ?? "")}
                        onChange={(e) => setField("gmp_desc", e.target.value)}
                        maxLength={50}
                      />
                    </Field>
                  </FieldGroup>
                </section>
                <section className="rounded-lg border p-4">
                  <h2 className="mb-4 text-sm font-semibold">Flags</h2>
                  <FieldGroup className="grid gap-4 sm:grid-cols-2">
                    {(
                      [
                        ["gmp_flag_use", "Use"],
                        ["gmp_flag_group_sls", "Group Sales"],
                        ["gmp_flag_group_cndn", "Group CNDN"],
                        ["gmp_flag_group_sample", "Group Sample"],
                        ["gmp_flag_exclude_ppn", "Exclude PPN"],
                      ] as const
                    ).map(([n, l]) => (
                      <Field key={n}>
                        <FieldLabel>{l}</FieldLabel>
                        <Switch
                          checked={String(values[n] ?? (n === "gmp_flag_use" ? "Y" : "N")) === "Y"}
                          onCheckedChange={(v) => setField(n, v ? "Y" : "N")}
                        />
                      </Field>
                    ))}
                  </FieldGroup>
                </section>
                <section className="rounded-lg border p-4 xl:col-span-2">
                  <div className="mb-3 flex justify-between">
                    <h2 className="text-sm font-semibold">Tax Prefix Details</h2>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setDetails((c) => [
                          ...c,
                          { gmpd_seq_no: "", gmpd_prefix: "", gmpd_amt_to: "", gmpd_amt_from: "" },
                        ])
                      }
                    >
                      <PlusIcon />
                      Add prefix
                    </Button>
                  </div>
                  {details.length === 0 ? (
                    <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                      No details added.
                    </p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Sequence</TableHead>
                          <TableHead>Prefix</TableHead>
                          <TableHead>Amount To</TableHead>
                          <TableHead>Amount From</TableHead>
                          <TableHead />
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {details.map((d, i) => (
                          <TableRow key={i}>
                            <TableCell>
                              <Input
                                value={d.gmpd_seq_no}
                                onChange={(e) =>
                                  setDetails((c) =>
                                    c.map((x, j) => (j === i ? { ...x, gmpd_seq_no: e.target.value } : x)),
                                  )
                                }
                                maxLength={30}
                              />
                            </TableCell>
                            <TableCell>
                              <Input
                                value={d.gmpd_prefix ?? ""}
                                onChange={(e) =>
                                  setDetails((c) =>
                                    c.map((x, j) => (j === i ? { ...x, gmpd_prefix: e.target.value } : x)),
                                  )
                                }
                                maxLength={20}
                              />
                            </TableCell>
                            <TableCell>
                              <Input
                                type="number"
                                value={String(d.gmpd_amt_to ?? "")}
                                onChange={(e) =>
                                  setDetails((c) =>
                                    c.map((x, j) => (j === i ? { ...x, gmpd_amt_to: e.target.value } : x)),
                                  )
                                }
                              />
                            </TableCell>
                            <TableCell>
                              <Input
                                type="number"
                                value={String(d.gmpd_amt_from ?? "")}
                                onChange={(e) =>
                                  setDetails((c) =>
                                    c.map((x, j) => (j === i ? { ...x, gmpd_amt_from: e.target.value } : x)),
                                  )
                                }
                              />
                            </TableCell>
                            <TableCell>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                onClick={() => setDetails((c) => c.filter((_, j) => j !== i))}
                              >
                                <Trash2Icon />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </section>
              </div>
            </div>
            <DrawerFooter className="flex-row">
              <Button type="button" variant="outline" onClick={() => setDrawerOpen(false)} className="flex-auto">
                Cancel
              </Button>
              <Button type="submit" disabled={saving} className="flex-auto">
                {saving ? "Saving..." : "Save"}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
