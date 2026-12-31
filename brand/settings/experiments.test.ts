import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { HIDDEN_EXPERIMENTS } from './experiments'
import { HIDDEN_SETTINGS_SECTIONS } from './hidden-sections'
import { IS_BOTS_SECTION_OFFERED } from './sidebar-sections'

describe('Experimental settings page', () => {
  const search = readFileSync(
    resolve('src/renderer/src/components/settings/advanced/experimental-search.ts'),
    'utf8'
  )

  it('is offered', () => {
    expect(HIDDEN_SETTINGS_SECTIONS).not.toContain('experimental')
  })

  // An upstream rename would bring the row back without a word.
  it.each(HIDDEN_EXPERIMENTS)('%s still names an upstream row', (key) => {
    expect(search).toMatch(new RegExp(`\\n {6}${key}: \\{`))
  })
})

describe('sidebar section switches', () => {
  it('offers every section but Bots', () => {
    expect(IS_BOTS_SECTION_OFFERED).toBe(false)
    // Both lists of switches still ask the one function that carries the hook.
    for (const list of [
      'settings/appearance/SidebarSectionsSetting',
      'sidebar/SidebarSectionMenus'
    ]) {
      const source = readFileSync(resolve(`src/renderer/src/components/${list}.tsx`), 'utf8')
      expect(source).toContain('.filter(([id]) => isSidebarSectionOffered(settings, id))')
    }
  })
})
