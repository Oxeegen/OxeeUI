import { BRAND } from '@brand/config/brand'

type Translate = (key: string, fallback: string) => string

// Why BRAND in the fallbacks: the English fallback is used as-is by the default
// translator and before i18n starts, so it never passes the rebrand post-processor.
// Why a helper rather than inline: notification-options.ts sits at its line cap. Kept under
// src/main so the main locale subset still ships these keys' translations.
export function brandTestNotification(translate: Translate): { title: string; body: string } {
  return {
    title: translate('notifications.test.title', `${BRAND.productName} notifications are on`),
    body: translate(
      'notifications.test.body',
      `This is a test notification from ${BRAND.productName}.`
    )
  }
}
