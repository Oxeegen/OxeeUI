import { isBrandSettingsSectionHidden } from './hidden-sections'

/** Bots are off, so nothing should offer to list them in the sidebar. */
export const IS_BOTS_SECTION_OFFERED = !isBrandSettingsSectionHidden('bots')
