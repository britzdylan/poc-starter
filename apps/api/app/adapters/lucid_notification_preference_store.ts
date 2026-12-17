import User from '#models/user'
import type { NotificationPreferenceStore } from '#modules/notification/contracts/index'

export class LucidNotificationPreferenceStore implements NotificationPreferenceStore {
  constructor(private allowed: readonly string[]) {}

  async isEnabled(userId: number, preference: string): Promise<boolean> {
    if (!this.allowed.includes(preference)) return false
    const user = await User.find(userId)
    if (!user) return false
    const value = (user as unknown as Record<string, unknown>)[preference]
    return value === true || value === 1
  }
}
