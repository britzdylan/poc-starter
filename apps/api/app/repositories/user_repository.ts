import User from '#models/user'
import type { EmailPreferences } from '@poc/types'

export class UserRepository {
  findOrFail(userId: number) {
    return User.findOrFail(userId)
  }

  async updatePreferences(userId: number, changes: Partial<EmailPreferences>) {
    const user = await User.findOrFail(userId)
    user.merge(changes)
    await user.save()
    return user
  }
}

export default new UserRepository()
