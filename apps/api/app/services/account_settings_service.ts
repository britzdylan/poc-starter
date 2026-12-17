import ApiService from '#modules/api/service'
import userRepository, { type UserRepository } from '#repositories/user_repository'
import { responseCodes } from '#codes/response_codes'
import type User from '#models/user'
import type { EmailPreferences } from '@poc/types'

function toPreferences(user: User): EmailPreferences {
  return {
    emailMarketing: user.emailMarketing,
    emailProductUpdates: user.emailProductUpdates,
    emailSecurityAlerts: user.emailSecurityAlerts,
    emailWeeklyDigest: user.emailWeeklyDigest,
  }
}

export class AccountSettingsService extends ApiService {
  namespace = 'accountSettings'

  constructor(private users: UserRepository = userRepository) {
    super()
  }

  async getPreferences(userId: number) {
    const user = await this.users.findOrFail(userId)
    return this.prepareResponse(toPreferences(user), responseCodes.NOTIFICATIONS_FETCHED.code)
  }

  async updatePreferences(userId: number, changes: Partial<EmailPreferences>) {
    const user = await this.users.updatePreferences(userId, changes)
    return this.prepareResponse(toPreferences(user), responseCodes.NOTIFICATIONS_UPDATED.code)
  }
}

export default new AccountSettingsService()
