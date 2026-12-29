import { useCallback, useEffect, useState } from "react"
import type { PaginationState, SortingState } from "@tanstack/react-table"
import { toast } from "@/components/ui/toast"
import { listMasterData } from "@/lib/master-data"

/** Server-side list state shared by the two AR Payment tables. */
export function useMasterList<T>(path: string) {
  const [rows, setRows] = useState<T[]>([])
  const [total, setTotal] = useState(0)
  const [pageCount, setPageCount] = useState(1)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })
  const [sorting, setSorting] = useState<SortingState>([])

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
      const result = await listMasterData<T>(path, params)
      setRows(result.data)
      setTotal(result.total)
      setPageCount(result.last_page)
    } catch (cause) {
      toast.add({
        title: "Could not load data",
        description: cause instanceof Error ? cause.message : "Please try again.",
        type: "error",
      })
    } finally {
      setLoading(false)
    }
  }, [path, pagination.pageIndex, pagination.pageSize, search, sorting])

  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 0)
    return () => window.clearTimeout(timeout)
  }, [load])

  const applySearch = useCallback((value: string) => {
    setPagination((current) => ({ ...current, pageIndex: 0 }))
    setSearch(value)
  }, [])

  return {
    load,
    applySearch,
    table: {
      data: rows,
      loading,
      total,
      pageCount,
      pagination,
      sorting,
      onPaginationChange: setPagination,
      onSortingChange: setSorting,
    },
  }
}
