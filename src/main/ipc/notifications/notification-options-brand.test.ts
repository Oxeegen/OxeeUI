import { describe, expect, it } from 'vitest'
import { BRAND } from '@brand/config/brand'
import type { NotificationDispatchRequest } from '../../../shared/notifications/notification-settings-types'
import { buildNotificationOptions } from './notification-options'

const TEST_REQUEST: NotificationDispatchRequest = { source: 'test' }

describe('test notification copy (brand)', () => {
  it('names the product in the English fallbacks', () => {
    const options = buildNotificationOptions(TEST_REQUEST)
    expect(options.title).toBe(`${BRAND.productName} notifications are on`)
    expect(options.body).toBe(`This is a test notification from ${BRAND.productName}.`)
    expect(`${options.title} ${options.body}`).not.toMatch(/Orca/)
  })

  it('still lets translations win', () => {
    const options = buildNotificationOptions(TEST_REQUEST, (key) => `[${key}]`)
    expect(options).toEqual({
      title: '[notifications.test.title]',
      body: '[notifications.test.body]'
    })
  })
})
