import { app } from 'electron'
import { needsManualMacUpdate } from '@brand/updates/mac-manual-update'
import { isExternallyManagedLinuxInstall } from '../linux-package/linux-update-package-type'

/**
 * Whether this app can only announce updates, not install them (see
 * brand/updates/mac-manual-update.ts).
 *
 * Why inert under vitest: upstream's updater suites drive a packaged Mac app that
 * installs its own updates. mac-manual-update-build-brand.test.ts clears the flag.
 */
export function isManualMacUpdateBuild(): boolean {
  return !process.env.VITEST && needsManualMacUpdate(process.platform, app.isPackaged)
}

/** Any packaged app the user updates by hand: this one, or a Linux package manager's. */
export function announcesUpdatesOnly(): boolean {
  return isExternallyManagedLinuxInstall() || isManualMacUpdateBuild()
}
