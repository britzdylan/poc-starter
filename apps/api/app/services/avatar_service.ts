import { randomUUID } from 'node:crypto'
import ApiService from '#modules/api/service'
import { toPublicUser } from '#modules/contracts/index'
import accountService from '#services/account_service'
import { responseCodes } from '#codes/response_codes'

export interface AvatarUpload {
  extname?: string
  moveToDisk(key: string): Promise<unknown>
}

export type ProfileUpdater = Pick<typeof accountService, 'updateProfile'>

export function avatarKeyFor(userId: number, extname: string) {
  return `avatars/${userId}/${randomUUID()}.${extname}`
}

export class AvatarService extends ApiService {
  namespace = 'avatar'

  constructor(private profiles: ProfileUpdater = accountService) {
    super()
  }

  async replace(userId: number, upload: AvatarUpload) {
    const key = avatarKeyFor(userId, upload.extname ?? 'png')
    await upload.moveToDisk(key)
    const user = await this.profiles.updateProfile(userId, { avatarKey: key })
    return this.prepareResponse(toPublicUser(user), responseCodes.AVATAR_UPDATED.code)
  }

  async remove(userId: number) {
    const user = await this.profiles.updateProfile(userId, { avatarKey: null })
    return this.prepareResponse(toPublicUser(user), responseCodes.AVATAR_REMOVED.code)
  }
}

export default new AvatarService()
