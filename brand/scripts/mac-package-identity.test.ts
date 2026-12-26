import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import brand from '../config/brand.config.json'

const require = createRequire(import.meta.url)
const identity: {
  applyMacPackageIdentity: (
    appPath: string,
    run: (program: string, args: string[]) => string
  ) => void
  rebrandCliLauncher: (source: string) => string
  rebrandPlistValue: (value: unknown) => unknown
} = require(resolve('brand/scripts/mac-package-identity.cjs'))
const config: {
  mac: {
    identity: string
    hardenedRuntime: boolean
    notarize: boolean
    icon: string
    extendInfo: Record<string, unknown>
    extraResources: { to?: string }[]
    extraFiles: { to?: string }[]
    target: { target: string; arch: string[] }[]
  }
  dmg: { artifactName: string }
} = require(resolve('config/electron-builder.brand.cjs'))
const terminalHost: {
  buildMacTerminalHostInfo: (input: {
    appInfo: Record<string, string>
    usageDescriptions: Record<string, unknown>
    minimumOs: string
  }) => Record<string, unknown>
  findMacTerminalHostInfoProblems: (
    info: Record<string, unknown>,
    expected: { appId: string; usageDescriptions: Record<string, unknown>; minimumOs: string }
  ) => string[]
} = require(resolve('config/scripts/macos/terminal-host-bundle/macos-terminal-host-bundle.cjs'))
const { scripts }: { scripts: Record<string, string> } = JSON.parse(
  readFileSync(resolve('package.json'), 'utf8')
)

let scratch: string | null = null
afterEach(() => {
  if (scratch) {
    rmSync(scratch, { recursive: true, force: true })
    scratch = null
  }
})

describe('Mac package identity', () => {
  // Why: Apple silicon refuses to start an app with no signature, and a null
  // identity would skip signing without failing the build.
  it('signs ad hoc, for Apple silicon only', () => {
    expect(config.mac.identity).toBe('-')
    expect(config.mac.hardenedRuntime).toBe(false)
    expect(config.mac.notarize).toBe(false)
    expect(config.mac.target).toEqual([
      { target: 'dmg', arch: ['arm64'] },
      { target: 'zip', arch: ['arm64'] }
    ])
  })

  it('names the product in every permission prompt', () => {
    const texts = Object.values(config.mac.extendInfo).filter((v) => typeof v === 'string')
    // Positive control: upstream still ships these texts.
    expect(texts.some((text) => text.includes(brand.productName))).toBe(true)
    expect(texts.filter((text) => /\bOrca\b/.test(text))).toEqual([])
  })

  // Why: macOS asks in the name of the app that owns the terminals, and the packager
  // hands that app upstream's own texts, not the ones the main app was given.
  it('names the product in the terminal helper it is given upstream texts for', () => {
    const usageDescriptions = {
      NSCalendarsUsageDescription: 'Orca allows terminal tools to access your calendars.',
      NSBonjourServices: ['_http._tcp']
    }
    const minimumOs = '13.5'
    const info = terminalHost.buildMacTerminalHostInfo({
      appInfo: { CFBundleIdentifier: brand.appId, CFBundleShortVersionString: '0.4.0' },
      usageDescriptions,
      minimumOs
    })
    expect(info.NSCalendarsUsageDescription).toBe(
      `${brand.productName} allows terminal tools to access your calendars.`
    )
    expect(info.NSBonjourServices).toEqual(['_http._tcp'])
    // The packager checks the finished helper against the same upstream texts.
    const expected = { appId: brand.appId, usageDescriptions, minimumOs }
    expect(terminalHost.findMacTerminalHostInfoProblems(info, expected)).toEqual([])
  })

  it('rebrands the helper apps and the command in the staged app', () => {
    scratch = mkdtempSync(join(tmpdir(), 'mac-identity-'))
    const resources = join(scratch, 'Contents', 'Resources')
    const plists = ['Orca Computer Use.app', 'Orca Menu Bar.app'].map((name) =>
      join(resources, name, 'Contents', 'Info.plist')
    )
    for (const plist of plists) {
      mkdirSync(dirname(plist), { recursive: true })
      writeFileSync(
        plist,
        JSON.stringify({ CFBundleIdentifier: 'com.stablyai.orca.x', CFBundleName: 'Orca Menu Bar' })
      )
    }
    const launcher = join(resources, 'bin', 'orca')
    mkdirSync(dirname(launcher), { recursive: true })
    writeFileSync(launcher, readFileSync(resolve('resources/darwin/bin/orca'), 'utf8'))
    chmodSync(launcher, 0o755)

    identity.applyMacPackageIdentity(scratch, (_program, args) =>
      args.includes('json') ? readFileSync(args.at(-1) ?? '', 'utf8') : ''
    )

    expect(plists.map((plist) => JSON.parse(readFileSync(plist, 'utf8')))).toEqual([
      { CFBundleIdentifier: `${brand.appId}.computer-use`, CFBundleName: 'OxeeUI Menu Bar' },
      { CFBundleIdentifier: `${brand.appId}.menu-bar`, CFBundleName: 'OxeeUI Menu Bar' }
    ])
    const command = readFileSync(launcher, 'utf8')
    expect(command).toContain(`ELECTRON="$CONTENTS/MacOS/${brand.executableName}"`)
    expect(command).not.toContain('MacOS/Orca"')
  })

  it('fails the build when upstream renames what it rewrites', () => {
    expect(() => identity.rebrandCliLauncher('#!/usr/bin/env bash\n')).toThrow(/no longer contains/)
    // The two helper names are upstream literals; the packager must still ship them.
    expect(config.mac.extraResources.map((entry) => entry.to)).toEqual(
      expect.arrayContaining(['Orca Computer Use.app', 'Orca Menu Bar.app', 'bin/orca'])
    )
  })

  // Why: macOS looks notification settings up by the id compiled into this helper.
  it('builds the notification helper with the packaged app id', () => {
    expect(scripts['build:mac:brand']).toContain(
      `build:notification-status-macos --bundle-id ${brand.appId}`
    )
    expect(scripts['build:mac:brand'].indexOf('build:native')).toBeLessThan(
      scripts['build:mac:brand'].indexOf('build:notification-status-macos')
    )
  })

  it('ships an icon file made of complete PNG images', () => {
    expect(config.mac.icon).toBe('resources/build/icon.icns')
    const icns = readFileSync(resolve(config.mac.icon))
    expect(icns.toString('ascii', 0, 4)).toBe('icns')
    expect(icns.readUInt32BE(4)).toBe(icns.length)
    const sizes: number[] = []
    for (let offset = 8; offset < icns.length; offset += icns.readUInt32BE(offset + 4)) {
      expect(icns.toString('ascii', offset + 9, offset + 12)).toBe('PNG')
      sizes.push(icns.readUInt32BE(offset + 24))
    }
    expect(sizes).toEqual([32, 64, 128, 256, 256, 512, 512, 1024])
  })
})
