export type PasswordCredentials = {
  password: string
  password_confirmation: string
}

export type LoginCredentials = {
  email: string
  password: string
}

export type SignupCredentials = {
  email: string
  firstName?: string
  lastName?: string
} & PasswordCredentials

export type UpdatePasswordCredentials = {
  token: string
} & PasswordCredentials

export type TokenPayload = {
  token: string
}

export type EmailPayload = {
  email: string
}
