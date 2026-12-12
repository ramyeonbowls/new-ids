import { mutationOptions, queryOptions } from "@tanstack/react-query"

import {
  createMasterData,
  deleteMasterData,
  importMasterData,
  listMasterData,
  updateMasterData,
} from "@/lib/master-data"

export function masterListOptions<T>(input: {
  endpoint: string
  page: number
  perPage: number
  search: string
  sort?: string
  direction?: "asc" | "desc"
}) {
  return queryOptions({
    queryKey: [
      "master",
      input.endpoint,
      { page: input.page, perPage: input.perPage, search: input.search, sort: input.sort, direction: input.direction },
    ] as const,
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(input.page),
        per_page: String(input.perPage),
        search: input.search,
      })
      if (input.sort) {
        params.set("sort", input.sort)
        params.set("direction", input.direction ?? "asc")
      }
      return listMasterData<T>(input.endpoint, params)
    },
  })
}

export function masterRelationOptions<T>(endpoint: string) {
  return queryOptions({
    queryKey: ["master", "relation", endpoint] as const,
    queryFn: () => listMasterData<T>(endpoint, new URLSearchParams({ per_page: "100" })),
    staleTime: 60_000,
  })
}

export function masterRelationKeys(endpoint: string) {
  return ["master", "relation", endpoint] as const
}

export function masterListKeyPrefix(endpoint: string) {
  return ["master", endpoint] as const
}

export function masterSaveMutationOptions(endpoint: string) {
  return mutationOptions({
    mutationFn: (payload: { id?: string; values: Record<string, unknown> }) =>
      payload.id
        ? updateMasterData<Record<string, unknown>>(endpoint, payload.id, payload.values)
        : createMasterData<Record<string, unknown>>(endpoint, payload.values),
  })
}

export function masterDeleteMutationOptions(endpoint: string) {
  return mutationOptions({
    mutationFn: (id: string) => deleteMasterData(endpoint, id),
  })
}

export function masterImportMutationOptions(endpoint: string) {
  return mutationOptions({
    mutationFn: (rows: Record<string, unknown>[]) => importMasterData(endpoint, { rows }),
  })
}
