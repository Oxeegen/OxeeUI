#!/usr/bin/env node
/**
 * Checks a packaged Mac app on the runner that built it: identity, signature, the
 * bundled command, the disk image, and that the app starts and stays up.
 *
 * Why it exists: nobody on this project has a Mac, so the release job is the only
 * place where a broken Mac package can be noticed before a user installs it.
 *
 * Usage: node brand/scripts/verify-mac-package.mjs <version>
 */

import { execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..', '..')
const brand = JSON.parse(readFileSync(path.join(ROOT, 'brand/config/brand.config.json'), 'utf8'))
const version = process.argv[2]
const app = path.join(ROOT, 'dist', 'mac-arm64', `${brand.productName}.app`)
const contents = path.join(app, 'Contents')
const terminalHost = path.join(contents, 'Helpers', 'Orca Agents.app')
const upstreamName = new RegExp(`\\b${brand.upstream.productName}\\b`)
const STARTUP_MS = 30_000
const problems = []

const check = (ok, message) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${message}`)
  if (!ok) {
    problems.push(message)
  }
}
const run = (program, args, options = {}) =>
  execFileSync(program, args, { encoding: 'utf8', timeout: 120_000, ...options })
const succeeds = (program, args) => {
  try {
    run(program, args, { stdio: 'pipe' })
    return true
  } catch (error) {
    console.log(String(error.stderr ?? error.message).trim())
    return false
  }
}
const plist = (file) => JSON.parse(run('/usr/bin/plutil', ['-convert', 'json', '-o', '-', file]))

function checkIdentity() {
  const info = plist(path.join(contents, 'Info.plist'))
  check(info.CFBundleIdentifier === brand.appId, `bundle id is ${info.CFBundleIdentifier}`)
  check(info.CFBundleIconName === undefined, 'no icon catalog is named')
  check(info.CFBundleDisplayName === brand.productName, `name is ${info.CFBundleDisplayName}`)
  check(
    info.CFBundleShortVersionString === version,
    `version is ${info.CFBundleShortVersionString}, expected ${version}`
  )
  const helpers = ['Orca Computer Use.app', 'Orca Menu Bar.app'].map((name) =>
    path.join(contents, 'Resources', name)
  )
  const frameworks = path.join(contents, 'Frameworks')
  for (const name of readdirSync(frameworks).filter((entry) => entry.endsWith('.app'))) {
    helpers.push(path.join(frameworks, name))
  }
  // The MIT licence requires this notice, which names the original product.
  check(info.NSHumanReadableCopyright === brand.copyright, 'copyright notice is the brand one')
  // CFBundleURLTypes names the shared link scheme and is never shown.
  const allowed = new Set(['CFBundleURLTypes', 'NSHumanReadableCopyright'])
  const named = Object.keys(info).filter(
    (key) => !allowed.has(key) && upstreamName.test(JSON.stringify(info[key]))
  )
  check(named.length === 0, `app Info.plist carries only the brand name ${named.join(', ')}`.trim())
  // The app that owns the terminals. Its file name is looked up at run time and stays.
  helpers.push(terminalHost)
  for (const helper of helpers) {
    const { CFBundleExecutable: _file, ...values } = plist(
      path.join(helper, 'Contents', 'Info.plist')
    )
    check(
      !upstreamName.test(JSON.stringify(values)) &&
        values.CFBundleIdentifier.startsWith(brand.appId),
      `${path.basename(helper)} is branded (${values.CFBundleIdentifier})`
    )
  }
}

function checkSignature() {
  check(
    succeeds('/usr/bin/codesign', ['--verify', '--deep', '--strict', '--verbose=2', app]),
    'signature verifies'
  )
  const notificationHelper = path.join(contents, 'MacOS', 'orca-notification-status')
  const details = execFileSync(
    '/bin/sh',
    ['-c', 'codesign -dv "$1" 2>&1', 'sh', notificationHelper],
    {
      encoding: 'utf8'
    }
  )
  // macOS files notification settings under this identifier.
  check(details.includes(`Identifier=${brand.appId}\n`), 'notification helper uses the app id')
}

/**
 * Every compiled file must run on the oldest macOS the package promises.
 *
 * Why: a compiler without a deployment target silently aims at the build machine's
 * own macOS, and the app would then fail only on the older Macs we never see.
 */
function checkOldestSystem() {
  const minimumOf = (bundle) =>
    plist(path.join(bundle, 'Contents', 'Info.plist')).LSMinimumSystemVersion
  const promised = minimumOf(app)
  // On an older macOS the app runs terminals itself instead of starting this helper.
  const hostMinimum = minimumOf(terminalHost)
  // Drives Xcode's iOS simulator, a feature this product hides; prebuilt by its vendor.
  const simulatorTool = path.join(contents, 'Resources', 'node_modules', 'serve-sim') + path.sep
  const newer = (a, b) => a.localeCompare(b, 'en', { numeric: true }) > 0
  const files = run('/bin/sh', [
    '-c',
    `find "$1" -type f \\( -perm +111 -o -name '*.node' -o -name '*.dylib' \\) -print`,
    'sh',
    app
  ])
  const tooNew = []
  let compiled = 0
  for (const file of files.split('\n').filter(Boolean)) {
    if (file.startsWith(simulatorTool)) {
      continue
    }
    const allowed = file.startsWith(terminalHost + path.sep) ? hostMinimum : promised
    let load = ''
    try {
      load = run('/usr/bin/otool', ['-l', file], { stdio: 'pipe', maxBuffer: 64 * 1024 * 1024 })
    } catch {
      continue
    }
    const targets = [
      ...load.matchAll(/^\s+minos (\S+)$/gm),
      ...load.matchAll(/LC_VERSION_MIN_MACOSX\n\s+cmdsize \d+\n\s+version (\S+)$/gm)
    ].map((match) => match[1])
    compiled += targets.length > 0 ? 1 : 0
    if (targets.some((target) => newer(target, allowed))) {
      tooNew.push(`${path.relative(contents, file)} (${targets.join(', ')})`)
    }
  }
  // Positive control: the app itself, its helpers and its native modules.
  check(compiled > 10, `${compiled} compiled files read`)
  check(tooNew.length === 0, `all run on macOS ${promised} ${tooNew.join(', ')}`.trim())
}

function checkCommand() {
  const command = path.join(contents, 'Resources', 'bin', 'orca')
  let output = ''
  try {
    output = run(command, ['--version'])
  } catch (error) {
    output = String(error.stderr ?? error.message)
  }
  check(output.includes(version), `bundled command reports ${output.trim()}`)
  // A plain --version is answered from Info.plist; this one has to start the app's own runtime.
  let help = ''
  try {
    help = run(command, ['serve', '--help'])
  } catch (error) {
    help = `${error.stdout ?? ''}${error.stderr ?? error.message}`
    check(false, `bundled command runs: ${help.trim().slice(0, 400)}`)
    return
  }
  check(help.length > 0, 'bundled command runs')
}

function checkDiskImage() {
  const image = path.join(ROOT, 'dist', `${brand.artifactSlug}-macos-arm64.dmg`)
  if (!existsSync(image)) {
    check(false, `${path.basename(image)} exists`)
    return
  }
  const mount = mkdtempSync(path.join(tmpdir(), 'brand-dmg-'))
  try {
    run('/usr/bin/hdiutil', ['attach', image, '-nobrowse', '-readonly', '-mountpoint', mount])
    const entries = readdirSync(mount)
    check(entries.includes(`${brand.productName}.app`), 'disk image holds the app')
    check(entries.includes('Applications'), 'disk image links to Applications')
  } finally {
    succeeds('/usr/bin/hdiutil', ['detach', mount, '-force'])
  }
}

/** Starts the real app against an empty profile and requires it to survive startup. */
async function checkStartup() {
  const home = mkdtempSync(path.join(tmpdir(), 'brand-home-'))
  const child = spawn(path.join(contents, 'MacOS', brand.productName), [], {
    env: { ...process.env, HOME: home, CFFIXED_USER_HOME: home, ORCA_BACKGROUND_LAUNCH: '1' },
    stdio: ['ignore', 'pipe', 'pipe']
  })
  let log = ''
  child.stdout.on('data', (chunk) => (log += chunk))
  child.stderr.on('data', (chunk) => (log += chunk))
  const exit = await new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), STARTUP_MS)
    child.on('exit', (code, signal) => {
      clearTimeout(timer)
      resolve(`code ${code}, signal ${signal}`)
    })
    child.on('error', (error) => {
      clearTimeout(timer)
      resolve(error.message)
    })
  })
  const renderers = exit === null ? run('/bin/ps', ['-axo', 'command']) : ''
  check(exit === null, exit === null ? 'app stays up' : `app exited during startup (${exit})`)
  check(renderers.includes(`${brand.productName} Helper (Renderer)`), 'a window process is running')
  console.log(`--- app output (last lines)\n${log.split('\n').slice(-25).join('\n')}\n---`)
  child.kill('SIGTERM')
  await new Promise((resolve) => setTimeout(resolve, 3000))
  child.kill('SIGKILL')
  rmSync(home, { recursive: true, force: true })
}

checkIdentity()
checkSignature()
checkOldestSystem()
checkCommand()
checkDiskImage()
await checkStartup()
if (problems.length > 0) {
  console.error(`\n${problems.length} problem(s) in the Mac package:\n  ${problems.join('\n  ')}`)
  process.exit(1)
}
console.log('\nMac package verified.')
process.exit(0)
