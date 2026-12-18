import { defineCodes } from '#constants'
import { responseCodes as moduleResponseCodes } from '#constants/responseCodes'

export const appResponseCodes = defineCodes({
  HEALTH_OK: {
    status: 200,
    code: 'M_HEALTH_OK',
  },
  AVATAR_UPDATED: {
    status: 200,
    code: 'M_AVATAR_UPDATED',
  },
  AVATAR_REMOVED: {
    status: 200,
    code: 'M_AVATAR_REMOVED',
  },
})

export const responseCodes = { ...moduleResponseCodes, ...appResponseCodes }
