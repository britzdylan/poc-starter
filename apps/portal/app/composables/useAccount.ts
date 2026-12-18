import type {
  ApiResponse,
  ApiResult,
  DeleteAccountPayload,
  EmailPreferences,
  IUser,
  ReplaceEmailPayload,
  ReplacePasswordPayload,
  UpdateProfilePayload,
} from '@poc/types'
import { ROUTE_MAP } from '@poc/constants'
import { fetchCatchHandler, toSuccessResult } from './useApi'

export function useAccount() {
  const api = useApi()

  const loading = useState('account-loading', () => false)
  const emailPreferences = useState<EmailPreferences | undefined>(
    'account-email-preferences',
    () => undefined
  )
  const user = useState<IUser | null>('auth-user')

  async function updateProfile(payload: UpdateProfilePayload): Promise<ApiResult<IUser>> {
    loading.value = true
    try {
      const response = await api.patch<ApiResponse<IUser>>(ROUTE_MAP.Profile, payload)
      user.value = response.data
      return toSuccessResult(response)
    } catch (error) {
      return fetchCatchHandler(error)
    } finally {
      loading.value = false
    }
  }

  async function uploadAvatar(file: File): Promise<ApiResult<IUser>> {
    loading.value = true
    try {
      const body = new FormData()
      body.append('avatar', file)
      const response = await api.post<ApiResponse<IUser>>(ROUTE_MAP.Avatar, body)
      user.value = response.data
      return toSuccessResult(response)
    } catch (error) {
      return fetchCatchHandler(error)
    } finally {
      loading.value = false
    }
  }

  async function removeAvatar(): Promise<ApiResult<IUser>> {
    loading.value = true
    try {
      const response = await api.delete<ApiResponse<IUser>>(ROUTE_MAP.Avatar)
      user.value = response.data
      return toSuccessResult(response)
    } catch (error) {
      return fetchCatchHandler(error)
    } finally {
      loading.value = false
    }
  }

  async function replaceEmail(payload: ReplaceEmailPayload): Promise<ApiResult<IUser>> {
    loading.value = true
    try {
      const response = await api.post<ApiResponse<IUser>>(ROUTE_MAP.ReplaceEmail, payload)
      user.value = response.data
      return toSuccessResult(response)
    } catch (error) {
      return fetchCatchHandler(error)
    } finally {
      loading.value = false
    }
  }

  async function confirmEmailChange(token: string): Promise<ApiResult<IUser>> {
    loading.value = true
    try {
      const response = await api.post<ApiResponse<IUser>>(ROUTE_MAP.ConfirmEmailChange, { token })
      if (user.value && user.value.id === response.data.id) user.value = response.data
      return toSuccessResult(response)
    } catch (error) {
      return fetchCatchHandler(error)
    } finally {
      loading.value = false
    }
  }

  async function replacePassword(payload: ReplacePasswordPayload): Promise<ApiResult<null>> {
    loading.value = true
    try {
      return toSuccessResult(await api.post<ApiResponse<null>>(ROUTE_MAP.ReplacePassword, payload))
    } catch (error) {
      return fetchCatchHandler(error)
    } finally {
      loading.value = false
    }
  }

  async function getEmailPreferences(): Promise<ApiResult<EmailPreferences>> {
    loading.value = true
    try {
      const response = await api.get<ApiResponse<EmailPreferences>>(ROUTE_MAP.Notifications)
      emailPreferences.value = response.data
      return toSuccessResult(response)
    } catch (error) {
      return fetchCatchHandler(error)
    } finally {
      loading.value = false
    }
  }

  async function updateEmailPreferences(
    payload: Partial<EmailPreferences>
  ): Promise<ApiResult<EmailPreferences>> {
    loading.value = true
    try {
      const response = await api.put<ApiResponse<EmailPreferences>>(ROUTE_MAP.Notifications, payload)
      emailPreferences.value = response.data
      return toSuccessResult(response)
    } catch (error) {
      return fetchCatchHandler(error)
    } finally {
      loading.value = false
    }
  }

  async function deleteAccount(payload: DeleteAccountPayload): Promise<ApiResult<null>> {
    loading.value = true
    try {
      const response = await api.delete<ApiResponse<null>>(ROUTE_MAP.DeleteAccount, {
        body: payload,
      })
      user.value = null
      return toSuccessResult(response)
    } catch (error) {
      return fetchCatchHandler(error)
    } finally {
      loading.value = false
    }
  }

  return {
    loading: readonly(loading),
    emailPreferences: readonly(emailPreferences),
    updateProfile,
    uploadAvatar,
    removeAvatar,
    replaceEmail,
    confirmEmailChange,
    replacePassword,
    getEmailPreferences,
    updateEmailPreferences,
    deleteAccount,
  }
}
