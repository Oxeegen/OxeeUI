import { isBrandSettingsSectionHidden } from './hidden-sections'

/** Bots are off, so nothing should offer to list them in the sidebar. */
export const IS_BOTS_SECTION_OFFERED = !isBrandSettingsSectionHidden('bots')

/** The `[id, control]` pairs of upstream's sidebar section switches, without the ones not offered. */
export function offeredSidebarSections<T>(controls: Record<string, T>): [string, T][] {
  return Object.entries(controls).filter(([id]) => id !== 'bots' || IS_BOTS_SECTION_OFFERED)
}
