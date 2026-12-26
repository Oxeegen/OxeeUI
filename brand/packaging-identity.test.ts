import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import brand from './config/brand.config.json'

const require = createRequire(import.meta.url)

type BuilderConfig = {
  appId: string
  productName: string
  extraMetadata: { name?: string }
  nsis?: { perMachine?: boolean }
  mac: { extendInfo: Record<string, unknown>; extraResources: { to?: string }[] }
}

const config = require(resolve('config/electron-builder.brand.cjs')) as BuilderConfig
const sourceName = (JSON.parse(readFileSync(resolve('package.json'), 'utf8')) as { name: string })
  .name

/**
 * What the packaged app is called on disk, as opposed to on screen.
 *
 * electron-builder names the per-user Windows install folder and the update
 * download cache after the packaged manifest `name`. Left at the source
 * package.json's `orca`, installing OxeeUI overwrote an installed upstream app in
 * %LOCALAPPDATA%\Programs\orca — which is how it happened in practice.
 */
describe('packaging identity', () => {
  it('packages under the brand slug, not the source package name', () => {
    expect(config.extraMetadata.name).toBe(brand.artifactSlug)
    expect(config.extraMetadata.name).not.toBe(sourceName)
  })

  // Why: the one-click installer names the folder after the manifest name, the
  // assisted one (since v1.4.323) after productName. Windows ignores case, so both
  // give the same folder as long as the two names differ only in case. A
  // per-machine installer would move the app to Program Files.
  it('installs per user into the same folder whichever installer built it', () => {
    expect(config.nsis?.perMachine).not.toBe(true)
    expect(config.productName.toLowerCase()).toBe(brand.artifactSlug)
    expect(config.productName.toLowerCase()).not.toBe(brand.upstream.productName.toLowerCase())
  })

  // Why: macOS 26 prefers this compiled catalog over icon.icns, and it holds
  // upstream's artwork.
  it('leaves upstream artwork out of the Mac app', () => {
    expect(config.mac.extendInfo).not.toHaveProperty('CFBundleIconName')
    expect(config.mac.extraResources.map((entry) => entry.to)).not.toContain('Assets.car')
    expect(config.mac.extraResources.length).toBeGreaterThan(0)
  })

  // Why: the installer reuses the install location stored under a GUID derived
  // from appId. Keeping appId stable is what lets existing installs update in
  // place instead of landing in a second folder.
  it('keeps the appId that existing installs are registered under', () => {
    expect(config.appId).toBe(brand.appId)
    expect(config.productName).toBe(brand.productName)
  })
})
