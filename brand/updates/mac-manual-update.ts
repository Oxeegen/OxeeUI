import { BRAND } from '@brand/config/brand'

/**
 * Updates on a Mac build without a Developer ID signature.
 *
 * Why they are manual: macOS installs an in-app update only when its signature
 * satisfies the running app's. An ad-hoc signature is tied to one exact build, so
 * a download would always fail at the last step. The app still checks for updates
 * and announces them; the card then offers the disk image instead of an install
 * that cannot work. Setting `macDeveloperIdSigned` in brand.config.json turns the
 * normal in-app update back on.
 */
export function needsManualMacUpdate(
  platform: NodeJS.Platform,
  isPackaged: boolean,
  isDeveloperIdSigned: boolean = BRAND.macDeveloperIdSigned
): boolean {
  return platform === 'darwin' && isPackaged && !isDeveloperIdSigned
}

/** The disk image each release publishes for Apple silicon. */
export const MAC_DISK_IMAGE_NAME = `${BRAND.artifactSlug}-macos-arm64.dmg`

const NOTE = {
  en: `Download the new version, open it, and drag ${BRAND.productName} to Applications to replace this one. Your settings are kept.`,
  fr: `Téléchargez la nouvelle version, ouvrez-la, puis glissez ${BRAND.productName} dans Applications pour remplacer celle-ci. Vos réglages sont conservés.`
}

const DOWNLOAD_LABEL = { en: 'Download', fr: 'Télécharger' }

// Why a table here and not catalog keys: upstream's catalogs stay byte-identical
// to upstream (see brand/i18n/rebrand.ts), so brand-only copy lives with the brand.
function forLanguage(table: { en: string; fr: string }, language: string): string {
  return language.toLowerCase().startsWith('fr') ? table.fr : table.en
}

export function macManualUpdateNote(language: string): string {
  return forLanguage(NOTE, language)
}

export function macManualUpdateDownloadLabel(language: string): string {
  return forLanguage(DOWNLOAD_LABEL, language)
}
