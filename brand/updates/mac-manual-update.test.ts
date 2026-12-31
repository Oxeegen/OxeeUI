import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  MAC_DISK_IMAGE_NAME,
  macManualUpdateDownloadLabel,
  macManualUpdateNote,
  needsManualMacUpdate
} from './mac-manual-update'

const config: {
  dmg: { artifactName: string }
} = createRequire(import.meta.url)(resolve('config/electron-builder.brand.cjs'))

describe('manual Mac updates', () => {
  it('applies only to a packaged Mac app without a Developer ID signature', () => {
    expect(needsManualMacUpdate('darwin', true, false)).toBe(true)
    expect(needsManualMacUpdate('darwin', true, true)).toBe(false)
    expect(needsManualMacUpdate('darwin', false, false)).toBe(false)
    expect(needsManualMacUpdate('win32', true, false)).toBe(false)
    expect(needsManualMacUpdate('linux', true, false)).toBe(false)
  })

  // Why: the download button builds this name; a mismatch is a 404 for every Mac user.
  it('links to the disk image the packager produces', () => {
    const packaged = config.dmg.artifactName.replace('${arch}', 'arm64').replace('${ext}', 'dmg')
    expect(MAC_DISK_IMAGE_NAME).toBe(packaged)
  })

  it('speaks French to French users and English to everyone else', () => {
    expect(macManualUpdateNote('fr')).toContain('glissez OxeeUI')
    expect(macManualUpdateNote('fr-CA')).toContain('glissez OxeeUI')
    expect(macManualUpdateNote('de')).toContain('drag OxeeUI')
    expect(macManualUpdateDownloadLabel('fr')).toBe('Télécharger')
    expect(macManualUpdateDownloadLabel('en')).toBe('Download')
  })
})
