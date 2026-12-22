import { resolve } from 'node:path'
import type { UserConfig } from 'electron-vite'
import { brandHtmlTitle } from './html-title'

/**
 * Adds the brand layer to upstream's build: the `@brand` alias for the main and
 * renderer bundles, and the window titles.
 *
 * Why a wrapper: `electron.vite.config.ts` sits at upstream's 300-line lint cap.
 */
export function withBrand(config: UserConfig): UserConfig {
  const alias = { '@brand': resolve('brand') }
  const { main, renderer } = config
  return {
    ...config,
    main: { ...main, resolve: { ...main?.resolve, alias: { ...main?.resolve?.alias, ...alias } } },
    renderer: {
      ...renderer,
      resolve: { ...renderer?.resolve, alias: { ...renderer?.resolve?.alias, ...alias } },
      plugins: [...(renderer?.plugins ?? []), brandHtmlTitle()]
    }
  }
}
