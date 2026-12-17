export interface ApiResponse<T> {
  data: T
  message: string | null
  success: boolean
}

export type ApiResult<T> =
  | { success: true; data: T; message: string | null }
  | { success: false; message: string; status?: number }

export interface PaginationMeta {
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: PaginationMeta
}

export interface PaginationParams {
  page?: number
  pageSize?: number
}

export interface ValidationIssue {
  field: string
  message: string
  rule?: string
}
