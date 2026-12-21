import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ERROR_CODES, STATUS } from '../../types'

describe('devices:mobileVibrate', () => {
  const sendClientEvent = vi.fn()

  beforeEach(() => {
    vi.resetModules()
    sendClientEvent.mockReset()
    vi.doMock('@expressms/smartapp-bridge', () => ({ default: { sendClientEvent, onReceive: vi.fn() } }))
  })

  it('sends the complete pattern in order and returns the client response', async () => {
    const { mobileVibrate } = await import('../../index')
    const response = { ref: 'vibration', payload: { status: STATUS.SUCCESS } }
    sendClientEvent.mockResolvedValue(response)
    const pattern = [
      { period: 100, intensity: 1 },
      { period: 50, intensity: 0 },
      { period: 200, intensity: 0.35 },
    ]

    await expect(mobileVibrate(pattern)).resolves.toBe(response)
    expect(sendClientEvent).toHaveBeenCalledTimes(1)
    expect(sendClientEvent).toHaveBeenCalledWith({ method: 'mobile_vibrate', params: { pattern } })
  })

  for (const step of [
    { period: -1, intensity: 1 },
    { period: 1.5, intensity: 1 },
    { period: 100, intensity: -0.1 },
    { period: 100, intensity: 1.1 },
    { period: 100, intensity: NaN },
  ]) {
    it(`rejects period ${step.period} and intensity ${step.intensity} before sending the pattern`, async () => {
      const { mobileVibrate } = await import('./vibration')

      await expect(mobileVibrate([{ period: 10, intensity: 1 }, step])).rejects.toThrow(RangeError)
      expect(sendClientEvent).not.toHaveBeenCalled()
    })
  }

  it('rejects when the bridge is unavailable', async () => {
    vi.doMock('@expressms/smartapp-bridge', () => ({ default: null }))
    const { mobileVibrate } = await import('./vibration')

    await expect(mobileVibrate([{ period: 100, intensity: 1 }])).rejects.toBe(ERROR_CODES.NO_BRIDGE)
  })
})
