import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { HIDDEN_EXPERIMENTS } from './experiments'
import { HIDDEN_SETTINGS_SECTIONS } from './hidden-sections'
import { offeredSidebarSections } from './sidebar-sections'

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
    const offered = offeredSidebarSections({ projects: 1, bots: 2, threads: 3 })
    expect(offered).toEqual([
      ['projects', 1],
      ['threads', 3]
    ])
  })
})
