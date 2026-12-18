const modulesConfig: Record<string, { description: string; emits: string[] }> = {
  auth: {
    description: 'Email registration, login, verification, password reset',
    emits: [
      'Auth:RegisterUser',
      'Auth:CreateNewVerificationToken',
      'Auth:ActivateUserAccount',
      'Auth:RequestPasswordReset',
      'Auth:ResetPassword',
      'Auth:Login',
      'Auth:Logout',
    ],
  },
  account: {
    description: 'Authenticated profile, email change, password change, account deletion',
    emits: [
      'Account:UpdateUserProfile',
      'Account:UpdateUserEmail',
      'Account:ConfirmEmailChange',
      'Account:UpdateUserPassword',
      'Account:DeleteAccount',
      'Account:Closed',
    ],
  },
  accountSettings: {
    description: 'Email notification preferences',
    emits: [],
  },
  avatar: {
    description: 'Avatar upload and removal',
    emits: [],
  },
}

export default modulesConfig
