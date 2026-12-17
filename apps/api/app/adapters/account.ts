import { AccountService } from '#modules/account/service'
import { LucidUserStore } from '#adapters/lucid_user_store'
import { DriveAvatarStorage } from './drive_avatar_storage.ts'
import { defaultAccountOptions, type AccountOptions } from '#modules/account/options'
import type { AccountClosureStep, AvatarStorage } from '#modules/account/contracts/index'

export { DriveAvatarStorage } from './drive_avatar_storage.ts'

export function createAccountService(
  avatars: AvatarStorage = new DriveAvatarStorage(),
  options: AccountOptions = defaultAccountOptions,
  closureSteps: AccountClosureStep[] = []
) {
  return new AccountService(new LucidUserStore(), avatars, options, closureSteps)
}
