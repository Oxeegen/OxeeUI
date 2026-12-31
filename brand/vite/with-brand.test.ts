import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { withBrand } from './with-brand'

describe('withBrand', () => {
  it('adds the alias and the title plugin and keeps everything upstream set', () => {
    const branded = withBrand({
      main: { resolve: { dedupe: ['zod'], alias: { a: 'x' } } },
      preload: { envPrefix: 'P' },
      renderer: { resolve: { alias: { b: 'y' } }, plugins: [{ name: 'theirs' }] }
    })
    expect(branded.main?.resolve).toEqual({
      dedupe: ['zod'],
      alias: { a: 'x', '@brand': resolve('brand') }
    })
    expect(branded.preload).toEqual({ envPrefix: 'P' })
    expect(branded.renderer?.resolve?.alias).toEqual({ b: 'y', '@brand': resolve('brand') })
    expect(branded.renderer?.plugins).toMatchObject([
      { name: 'theirs' },
      { name: 'brand-html-title' }
    ])
  })
})
