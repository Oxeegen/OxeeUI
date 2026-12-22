import { BRAND } from '@brand/config/brand'

// macOS files notification settings and Focus rules under the packaged app's own id.
const MACOS_PACKAGED_BUNDLE_ID = BRAND.appId

// Dev launches run a rebranded Electron.app whose bundle ID the launcher exports.
export function getMacosNotificationBundleId(): string {
  return process.env.ORCA_DEV_MACOS_BUNDLE_ID ?? MACOS_PACKAGED_BUNDLE_ID
}
