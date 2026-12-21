import bridge from '@expressms/smartapp-bridge'
import { ERROR_CODES, METHODS, StatusResponse, VibrationStep } from '../../types'

/** Play the vibration steps in order on the mobile device. */
export const mobileVibrate = async (pattern: readonly VibrationStep[]): Promise<StatusResponse> => {
  if (!bridge) return Promise.reject(ERROR_CODES.NO_BRIDGE)

  for (const { period, intensity } of pattern) {
    if (!Number.isInteger(period) || period < 0) {
      throw new RangeError('Vibration period must be a non-negative integer in milliseconds')
    }
    if (!Number.isFinite(intensity) || intensity < 0 || intensity > 1) {
      throw new RangeError('Vibration intensity must be between 0 and 1')
    }
  }

  const response = await bridge.sendClientEvent({
    method: METHODS.MOBILE_VIBRATE,
    params: { pattern },
  })

  return response as StatusResponse
}
