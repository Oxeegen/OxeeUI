/**
 * Gives a staged macOS app the brand's identity before it is signed.
 *
 * Why at package time: upstream names its app, its nested helpers and its command
 * line launcher with literals spread over the packager and the Swift build
 * scripts. Everything here is written into the staged .app, so none of those files
 * enters the fork's diff.
 *
 * Runs from afterPack, ahead of upstream's own afterPack, because that hook signs
 * every nested helper. A change made after it would break the signature.
 */

const { execFileSync } = require('node:child_process')
const { existsSync, readFileSync, writeFileSync } = require('node:fs')
const { join } = require('node:path')
const brand = require('../config/brand.config.json')

const UPSTREAM_NAME = new RegExp(`\\b${brand.upstream.productName}\\b`, 'g')

const HELPER_APPS = [
  { bundle: 'Orca Computer Use.app', idSuffix: 'computer-use' },
  { bundle: 'Orca Menu Bar.app', idSuffix: 'menu-bar' }
]

/** Swaps the upstream product name in every string of a plist value, keys untouched. */
function rebrandPlistValue(value) {
  if (typeof value === 'string') {
    return value.replace(UPSTREAM_NAME, brand.productName)
  }
  if (Array.isArray(value)) {
    return value.map(rebrandPlistValue)
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, rebrandPlistValue(v)]))
  }
  return value
}

/**
 * Rewrites upstream's permission texts in place.
 *
 * Why in place and not a copy: upstream gives the nested Electron helpers their
 * texts from the same shared object. The terminal helper does not depend on this:
 * macos-terminal-host-bundle.cjs renames its own texts.
 */
function rebrandUsageDescriptions(usageDescriptions) {
  Object.assign(usageDescriptions, rebrandPlistValue(usageDescriptions))
  return usageDescriptions
}

/** The bundled command starts the app by executable name, which upstream spells out. */
function rebrandCliLauncher(source) {
  const upstreamPath = `$CONTENTS/MacOS/${brand.upstream.productName}"`
  if (!source.includes(upstreamPath)) {
    throw new Error(`[brand] the macOS launcher no longer contains ${upstreamPath}`)
  }
  return source
    .replaceAll(upstreamPath, `$CONTENTS/MacOS/${brand.executableName}"`)
    .replaceAll(`${brand.upstream.productName}.app`, `${brand.productName}.app`)
}

function readPlist(path, run) {
  return JSON.parse(
    run('/usr/bin/plutil', ['-convert', 'json', '-o', '-', path], { encoding: 'utf8' })
  )
}

function writePlist(path, value, run) {
  writeFileSync(path, JSON.stringify(value))
  run('/usr/bin/plutil', ['-convert', 'xml1', path], { encoding: 'utf8' })
}

function applyMacPackageIdentity(appPath, run = execFileSync) {
  const resources = join(appPath, 'Contents', 'Resources')
  for (const { bundle, idSuffix } of HELPER_APPS) {
    const plist = join(resources, bundle, 'Contents', 'Info.plist')
    if (!existsSync(plist)) {
      throw new Error(`[brand] missing macOS helper ${plist}`)
    }
    writePlist(
      plist,
      {
        ...rebrandPlistValue(readPlist(plist, run)),
        CFBundleIdentifier: `${brand.appId}.${idSuffix}`
      },
      run
    )
  }
  const launcher = join(resources, 'bin', 'orca')
  // writeFileSync on an existing file keeps its executable mode.
  writeFileSync(launcher, rebrandCliLauncher(readFileSync(launcher, 'utf8')))
}

module.exports = {
  applyMacPackageIdentity,
  rebrandCliLauncher,
  rebrandPlistValue,
  rebrandUsageDescriptions
}
