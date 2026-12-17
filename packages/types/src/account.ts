export type UpdateProfilePayload = {
  firstName?: string
  lastName?: string
}

export type ReplaceEmailPayload = {
  email: string
}

export type ReplacePasswordPayload = {
  currentPassword: string
  newPassword: string
  newPassword_confirmation: string
}

export type DeleteAccountPayload = {
  password: string
}

export interface EmailPreferences {
  emailMarketing: boolean
  emailProductUpdates: boolean
  emailSecurityAlerts: boolean
  emailWeeklyDigest: boolean
}
