import { defineCodes } from '#constants'
import { exceptions as moduleExceptions } from '#constants/exceptions'

export const appExceptions = defineCodes({
  NOT_FOUND: {
    status: 404,
    code: 'E_NOT_FOUND',
  },
})

export const exceptions = { ...moduleExceptions, ...appExceptions }
