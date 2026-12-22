import { afterEach, describe, expect, it, vi } from 'vitest'

const electron = vi.hoisted(() => ({ app: { isPackaged: true } }))
vi.mock('electron', () => electron)

import { announceOnlyFields, isManualMacUpdateBuild } from './mac-manual-update-build'

const platform = process.platform
function onPlatform(value: NodeJS.Platform): void {
  Object.defineProperty(process, 'platform', { value })
}

describe('isManualMacUpdateBuild', () => {
  afterEach(() => {
    onPlatform(platform)
    electron.app.isPackaged = true
    vi.unstubAllEnvs()
  })

  it('is true in the shipped Mac app and nowhere else', () => {
    vi.stubEnv('VITEST', '')
    onPlatform('darwin')
    expect(isManualMacUpdateBuild()).toBe(true)
    expect(announceOnlyFields(false)).toEqual({ externallyManaged: true })
    electron.app.isPackaged = false
    expect(isManualMacUpdateBuild()).toBe(false)
    electron.app.isPackaged = true
    onPlatform('win32')
    expect(isManualMacUpdateBuild()).toBe(false)
    expect(announceOnlyFields(false)).toEqual({})
    expect(announceOnlyFields(true)).toEqual({ externallyManaged: true })
  })

  it("stays off under vitest so upstream's Mac updater suites keep their meaning", () => {
    onPlatform('darwin')
    expect(isManualMacUpdateBuild()).toBe(false)
  })
})
