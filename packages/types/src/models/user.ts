export type AuthMethod = 'email' | 'github' | 'google'

export interface IUser {
  id: number
  email: string
  pendingEmail: string | null
  authMethod: AuthMethod
  firstName: string
  lastName: string
  avatarKey: string | null
  emailVerifiedAt: string | null
}
