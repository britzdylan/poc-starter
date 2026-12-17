import type { ApiResponse, ApiResult } from '@poc/types'
import type { FetchError } from 'ofetch'

export function useApi() {
  const config = useRuntimeConfig()
  const route = useRoute();
  const localePath = useLocalePath()
  async function request<T>(url: string, options?: Parameters<typeof $fetch>[1]): Promise<T> {
    return $fetch<T>(url, {
      baseURL: config.public.apiUrl,
      credentials: 'include',
      onResponseError({ response }) {
        if (response.status >= 500 && response.status <= 599) {
          
          showError({
            status: response.status,
          })
        }
        if (response.status === 401 && !route.path.includes('/auth/')) {
          const user = useState('auth-user')
          user.value = null
          navigateTo(localePath('auth-login'))
        }
      },
      ...options,
    })
  }

  return {
    get: <T>(url: string, options?: Parameters<typeof $fetch>[1]) =>
      request<T>(url, { ...options, method: 'GET' }),

    post: <T>(url: string, body?: BodyInit | object | null, options?: Parameters<typeof $fetch>[1]) =>
      request<T>(url, { ...options, method: 'POST', body }),

    put: <T>(url: string, body?: BodyInit | object | null, options?: Parameters<typeof $fetch>[1]) =>
      request<T>(url, { ...options, method: 'PUT', body }),

    patch: <T>(url: string, body?: BodyInit | object | null, options?: Parameters<typeof $fetch>[1]) =>
      request<T>(url, { ...options, method: 'PATCH', body }),

    delete: <T>(url: string, options?: Parameters<typeof $fetch>[1]) =>
      request<T>(url, { ...options, method: 'DELETE' }),
  }
}

function isApiError(error: unknown): error is ApiResponse<null> {
  return typeof error === 'object' && error !== null && 'message' in error && 'success' in error && error.success === false
}

function getApiErrorResponse(error: unknown): ApiResponse<null> | null {
  if (isApiError(error)) {
    return error
  }
  if (error && typeof error === 'object' && 'data' in error && isApiError(error.data)) {
    return error.data
  }
  return null
}

export function fetchCatchHandler(error: unknown): ApiResult<never> {
  const apiError = getApiErrorResponse(error)
  const message = apiError?.message ?? 'E_SERVER_ERROR'
  return { success: false as const, message, status: (error as FetchError).status }
}

export function toSuccessResult<T>(response: ApiResponse<T>): ApiResult<T> {
  return { message: response.message, success: true, data: response.data }
}
