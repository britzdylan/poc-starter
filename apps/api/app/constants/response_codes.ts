import { defineCodes } from '#constants'
import { responseCodes as moduleResponseCodes } from '#constants/responseCodes'

export const appResponseCodes = defineCodes({
  HEALTH_OK: {
    status: 200,
    code: 'M_HEALTH_OK',
  },
})

export const responseCodes = { ...moduleResponseCodes, ...appResponseCodes }
