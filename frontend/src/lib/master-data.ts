import { queryClient } from "@/lib/query-client"
import { notifyAction, notifyValidation } from "@/lib/action-notifications"
import { request as apiRequest, normalizeResponse, ApiResponse } from "@/lib/api-adapter"

const TOKEN_KEY = "ids.auth.token"

function invalidateMasterCache(path: string) {
  void queryClient.invalidateQueries({ queryKey: ["master", path] })
  void queryClient.invalidateQueries({ queryKey: ["master", "relation"] })
}

export type MasterPage<T> = {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = sessionStorage.getItem(TOKEN_KEY)
  const response = await fetch(path, {
    ...options,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  
  const rawData = await response.json().catch(() => null)
  
  // Normalize response to new format
  const data = normalizeResponse<T>(rawData)
  
  if (!response.ok) {
    if (data.errors) {
      notifyValidation(data.errors)
    } else {
      notifyAction(
        "error",
        "Action failed",
        data.message ?? "Request failed.",
      )
    }
    throw new Error(data.message || "Request failed.")
  }
  
  return data as any
}

export function listMasterData<T>(path: string, params: URLSearchParams) {
  const key = ["master", path, params.toString()] as const
  return queryClient.fetchQuery({
    queryKey: key,
    staleTime: 30_000,
    queryFn: async () => {
      const response = await request<ApiResponse<T[]>>(
        `/api/${path}?${params.toString()}`,
      )
      
      // Handle both new and old format
      if (response.meta?.pagination) {
        return {
          data: response.data,
          current_page: response.meta.pagination.current_page,
          last_page: response.meta.pagination.last_page,
          per_page: response.meta.pagination.per_page,
          total: response.meta.pagination.total,
        }
      }
      
      // Fallback for old format that might not be wrapped
      return response as any
    },
  })
}

export function createMasterData<T>(path: string, values: T) {
  return request<{ data: T }>(`/api/${path}`, { method: "POST", body: JSON.stringify(values) }).then((result) => {
    invalidateMasterCache(path)
    return result
  })
}

export function updateMasterData<T>(path: string, id: string, values: T) {
  return request<{ data: T }>(`/api/${path}/${id}`, { method: "PUT", body: JSON.stringify(values) }).then((result) => {
    invalidateMasterCache(path)
    return result
  })
}

export function deleteMasterData(path: string, id: string) {
  return request<{ message: string }>(`/api/${path}/${id}`, { method: "DELETE" }).then((result) => {
    invalidateMasterCache(path)
    return result
  })
}

export function importMasterData(path: string, rows: Record<string, unknown>) {
  return request<{ imported: number }>(`/api/${path}/import`, { method: "POST", body: JSON.stringify(rows) }).then(
    (result) => {
      invalidateMasterCache(path)
      return result
    },
  )
}

export function exportMasterData<T>(path: string) {
  return request<{ data: T[] }>(`/api/${path}/export`).then((result) => {
    return result
  })
}
