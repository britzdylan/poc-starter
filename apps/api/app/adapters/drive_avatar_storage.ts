import drive from '@adonisjs/drive/services/main'
import type { DriveDisks } from '@adonisjs/drive/types'
import type { AvatarStorage } from '#modules/account/contracts/index'

export class DriveAvatarStorage implements AvatarStorage {
  constructor(private diskName?: keyof DriveDisks) {}

  async delete(key: string): Promise<void> {
    const disk = this.diskName ? drive.use(this.diskName) : drive.use()
    await disk.delete(key)
  }
}
