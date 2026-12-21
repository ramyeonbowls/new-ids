import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type OnChangeFn,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table"

import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { OptionCombobox } from "@/components/ui/option-combobox"
import { ChevronLeftIcon, ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon } from "lucide-react"

type ServerDataTableProps<T extends { id: string }> = {
  data: T[]
  columns: ColumnDef<T, any>[]
  loading: boolean
  pagination: PaginationState
  pageCount: number
  sorting: SortingState
  total: number
  onPaginationChange: OnChangeFn<PaginationState>
  onSortingChange: OnChangeFn<SortingState>
}

export function ServerDataTable<T extends { id: string }>({
  data,
  columns,
  loading,
  pagination,
  pageCount,
  sorting,
  total,
  onPaginationChange,
  onSortingChange,
}: ServerDataTableProps<T>) {
  const table = useReactTable({
    data,
    columns,
    state: { pagination, sorting },
    pageCount,
    manualPagination: true,
    manualSorting: true,
    onPaginationChange,
    onSortingChange,
    getCoreRowModel: getCoreRowModel(),
  })

  const currentPage = pagination.pageIndex + 1
  const safePageCount = Math.max(pageCount, 1)
  const visiblePages = (() => {
    if (safePageCount <= 7) {
      return Array.from({ length: safePageCount }, (_, index) => index + 1)
    }

    const pages = new Set([1, safePageCount, currentPage - 1, currentPage, currentPage + 1])
    return [...pages]
      .filter((page) => page >= 1 && page <= safePageCount)
      .sort((left, right) => left - right)
      .flatMap((page, index, pagesInRange) => {
        const previous = pagesInRange[index - 1]
        return previous && page - previous > 1 ? [-1, page] : [page]
      })
  })()

  const rangeEnd = Math.min((pagination.pageIndex + 1) * pagination.pageSize, total)

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-3">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  onClick={header.column.getToggleSortingHandler()}
                  className={header.column.getCanSort() ? "cursor-pointer select-none" : ""}
                >
                  <div className="flex items-center gap-1">
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    {{ asc: " ↑", desc: " ↓" }[header.column.getIsSorted() as string] ?? null}
                  </div>
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                Loading records...
              </TableCell>
            </TableRow>
          ) : table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                No records found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <div className="flex flex-col gap-3 px-1 py-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs whitespace-nowrap text-muted-foreground">
          Showing {rangeEnd} of {total}
        </p>

        <div className="flex flex-wrap items-center gap-3 sm:justify-end">
          <div className="flex items-center gap-2">
            <span className="text-xs whitespace-nowrap text-muted-foreground">Rows per page</span>
            <div className="max-h-8 w-18 [&_[data-slot=input-group]]:w-18">
              <OptionCombobox
                value={String(pagination.pageSize)}
                options={[5, 10, 25, 50, 100].map((pageSize) => ({
                  value: String(pageSize),
                  label: String(pageSize),
                }))}
                placeholder="Rows"
                onChange={(value) => {
                  if (!value) return
                  const nextPageSize = Number(value)
                  if (![5, 10, 25, 50, 100].includes(nextPageSize)) return
                  table.setPageIndex(0)
                  table.setPageSize(nextPageSize)
                }}
              />
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="First page"
              className="hidden sm:inline-flex"
              disabled={pagination.pageIndex === 0}
              onClick={() => table.setPageIndex(0)}
            >
              <ChevronsLeftIcon />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Previous page"
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
            >
              <ChevronLeftIcon />
            </Button>

            {visiblePages.map((page, index) =>
              page === -1 ? (
                <span key={`ellipsis-${index}`} className="px-1 text-xs text-muted-foreground">
                  ...
                </span>
              ) : (
                <Button
                  key={page}
                  variant={page === currentPage ? "default" : "outline"}
                  size="icon-sm"
                  aria-label={`Page ${page}`}
                  aria-current={page === currentPage ? "page" : undefined}
                  onClick={() => table.setPageIndex(page - 1)}
                  className={page === currentPage ? undefined : "border-none"}
                >
                  {page}
                </Button>
              ),
            )}

            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Next page"
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
            >
              <ChevronRightIcon />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Last page"
              className="hidden sm:inline-flex"
              disabled={pagination.pageIndex >= safePageCount - 1}
              onClick={() => table.setPageIndex(safePageCount - 1)}
            >
              <ChevronsRightIcon />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
