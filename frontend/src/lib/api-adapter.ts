/**
 * API Response Adapter
 * Normalizes both old and new API response formats to a consistent interface
 */

export interface ApiResponse<T = unknown> {
  success: boolean
  message?: string
  data?: T
  meta?: {
    pagination?: {
      current_page: number
      last_page: number
      per_page: number
      total: number
    }
    [key: string]: unknown
  }
  errors?: Record<string, string[]>
}

export interface LegacyResponse<T = unknown> {
  data?: T
  current_page?: number
  last_page?: number
  per_page?: number
  total?: number
  message?: string
  errors?: Record<string, string[]>
  [key: string]: unknown
}

/**
 * Detect if response is new format (has success field) or legacy format
 */
function isNewFormat(data: unknown): data is ApiResponse {
  return (
    typeof data === 'object' &&
    data !== null &&
    'success' in data &&
    typeof (data as any).success === 'boolean'
  )
}

/**
 * Convert legacy response to new format
 */
function normalizeResponse<T>(response: unknown): ApiResponse<T> {
  if (isNewFormat(response)) {
    return response
  }

  // Legacy format detection
  const legacy = response as LegacyResponse<T>

  // Check if it's a paginated response
  if (
    typeof legacy.data === 'object' &&
    Array.isArray(legacy.data) &&
    (legacy.current_page !== undefined || legacy.total !== undefined)
  ) {
    return {
      success: true,
      message: legacy.message || null,
      data: legacy.data,
      meta: {
        pagination: {
          current_page: legacy.current_page || 1,
          last_page: legacy.last_page || 1,
          per_page: legacy.per_page || 10,
          total: legacy.total || 0,
        },
      },
    }
  }

  // Check if it's a single object response
  if (typeof legacy.data === 'object' && !Array.isArray(legacy.data)) {
    return {
      success: true,
      message: legacy.message || null,
      data: legacy.data,
      meta: null,
    }
  }

  // Check if it's an error response
  if (legacy.errors && Object.keys(legacy.errors).length > 0) {
    return {
      success: false,
      message: legacy.message || 'Validation failed',
      data: null,
      errors: legacy.errors,
    }
  }

  // Default: assume it's a success message
  return {
    success: true,
    message: legacy.message || 'Success',
    data: legacy.data as T,
    meta: null,
  }
}

/**
 * Make an API request with automatic response normalization
 */
export async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const TOKEN_KEY = 'ids.auth.token'
  const token = sessionStorage.getItem(TOKEN_KEY)

  const response = await fetch(path, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  const rawData = await response.json().catch(() => null)

  // Normalize to new format regardless of actual format
  const data = normalizeResponse<T>(rawData)

  // Handle errors
  if (!response.ok) {
    if (data.errors) {
      const error = new Error(data.message || 'Validation failed') as any
      error.errors = data.errors
      error.statusCode = response.status
      throw error
    }

    const error = new Error(data.message || 'Request failed') as any
    error.statusCode = response.status
    throw error
  }

  return data as any
}

/**
 * Convert normalized response back to format expected by existing code
 * (for backward compatibility with master-data.ts)
 */
export function unwrapResponse<T>(response: ApiResponse<T>): T & any {
  if (response.meta?.pagination) {
    // For paginated responses, return array + pagination fields on root for backward compat
    return {
      ...(Array.isArray(response.data) ? response.data : []),
      current_page: response.meta.pagination.current_page,
      last_page: response.meta.pagination.last_page,
      per_page: response.meta.pagination.per_page,
      total: response.meta.pagination.total,
    } as any
  }

  // For single objects, return as-is
  return response.data as T
}
