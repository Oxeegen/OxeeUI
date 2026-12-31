import { app } from 'electron'
import { needsManualMacUpdate } from '@brand/updates/mac-manual-update'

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

/** Marks an update the app can announce but not install: here, or under a Linux package manager. */
export function announceOnlyFields(externallyManaged: boolean): { externallyManaged?: true } {
  return externallyManaged || isManualMacUpdateBuild() ? { externallyManaged: true } : {}
}
