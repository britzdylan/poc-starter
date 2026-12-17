import type {
  ApiResponse,
  ApiResult,
  IUser,
  LoginCredentials,
  SignupCredentials,
  UpdatePasswordCredentials,
} from '@poc/types'
import { ROUTE_MAP } from '@poc/constants'
import { fetchCatchHandler, toSuccessResult } from './useApi'

export function useAuth() {
  const api = useApi()

  const user = useState<IUser | null>('auth-user', () => null)
  const loading = useState('auth-loading', () => false)

  async function login(credentials: LoginCredentials): Promise<ApiResult<IUser>> {
    loading.value = true
    try {
      const response = await api.post<ApiResponse<IUser>>(ROUTE_MAP.Login, credentials)
      user.value = response.data
      return toSuccessResult(response)
    } catch (error) {
      return fetchCatchHandler(error)
    } finally {
      loading.value = false
    }
  }

  async function logout(): Promise<ApiResult<null>> {
    loading.value = true
    try {
      const response = await api.delete<ApiResponse<null>>(ROUTE_MAP.Logout)
      user.value = null
      return toSuccessResult(response)
    } catch (error) {
      return fetchCatchHandler(error)
    } finally {
      loading.value = false
    }
  }

  async function fetchUser(): Promise<ApiResult<IUser>> {
    try {
      const response = await api.get<ApiResponse<IUser>>(ROUTE_MAP.AuthenticatedUser)
      user.value = response.data
      return toSuccessResult(response)
    } catch (error) {
      user.value = null
      return fetchCatchHandler(error)
    }
  }

  async function signup(credentials: SignupCredentials): Promise<ApiResult<IUser>> {
    loading.value = true
    try {
      return toSuccessResult(await api.post<ApiResponse<IUser>>(ROUTE_MAP.Register, credentials))
    } catch (error) {
      return fetchCatchHandler(error)
    } finally {
      loading.value = false
    }
  }

  async function requestPasswordReset(email: string): Promise<ApiResult<null>> {
    loading.value = true
    try {
      return toSuccessResult(
        await api.post<ApiResponse<null>>(ROUTE_MAP.ResetPasswordRequest, { email })
      )
    } catch (error) {
      return fetchCatchHandler(error)
    } finally {
      loading.value = false
    }
  }

  async function validatePasswordResetToken(token: string): Promise<ApiResult<unknown>> {
    loading.value = true
    try {
      return toSuccessResult(
        await api.post<ApiResponse<unknown>>(ROUTE_MAP.ValidatePasswordReset, { token })
      )
    } catch (error) {
      return fetchCatchHandler(error)
    } finally {
      loading.value = false
    }
  }

  async function updatePassword(credentials: UpdatePasswordCredentials): Promise<ApiResult<null>> {
    loading.value = true
    try {
      return toSuccessResult(await api.post<ApiResponse<null>>(ROUTE_MAP.UpdatePassword, credentials))
    } catch (error) {
      return fetchCatchHandler(error)
    } finally {
      loading.value = false
    }
  }

  async function activateAccount(token: string): Promise<ApiResult<IUser>> {
    loading.value = true
    try {
      return toSuccessResult(
        await api.post<ApiResponse<IUser>>(ROUTE_MAP.ActivateAccount, { token })
      )
    } catch (error) {
      return fetchCatchHandler(error)
    } finally {
      loading.value = false
    }
  }

  async function requestAccountActivation(email: string): Promise<ApiResult<null>> {
    loading.value = true
    try {
      return toSuccessResult(
        await api.post<ApiResponse<null>>(ROUTE_MAP.ActivateAccountRequest, { email })
      )
    } catch (error) {
      return fetchCatchHandler(error)
    } finally {
      loading.value = false
    }
  }

  const isAuthenticated = computed(() => user.value !== null)

  return {
    user: readonly(user),
    loading: readonly(loading),
    isAuthenticated,
    login,
    logout,
    fetchUser,
    signup,
    requestPasswordReset,
    validatePasswordResetToken,
    updatePassword,
    activateAccount,
    requestAccountActivation,
  }
}
