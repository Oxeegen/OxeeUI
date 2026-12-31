import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { BRAND } from '@brand/config/brand'
import { resolveWindowsUpdateInstallDirectory } from './windows-update-install-directory'

describe('update folder of a moved install (brand)', () => {
  let root = ''
  afterEach(() => rmSync(root, { recursive: true, force: true }))

  it('follows the folder the app runs from, unless it holds other files', () => {
    root = mkdtempSync(join(tmpdir(), 'brand-install-directory-'))
    const directory = join(root, BRAND.productName)
    const exe = join(directory, `${BRAND.executableName}.exe`)
    mkdirSync(join(directory, 'resources'), { recursive: true })
    writeFileSync(exe, '')
    writeFileSync(join(directory, `Uninstall ${BRAND.productName}.exe`), '')
    expect(resolveWindowsUpdateInstallDirectory('win32', exe, [])).toBe(directory)

    writeFileSync(join(directory, 'notes.txt'), '')
    expect(resolveWindowsUpdateInstallDirectory('win32', exe, [])).toBeUndefined()
  })
})
