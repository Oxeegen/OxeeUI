import {
  MAC_DISK_IMAGE_NAME,
  macManualUpdateDownloadLabel,
  macManualUpdateNote
} from '@brand/updates/mac-manual-update'
import { LATEST_RELEASE_DOWNLOAD_URL } from '../../../../../shared/updater/release-channel'
import { Button } from '../../ui/button'
import { getUiLanguageTag } from '@/i18n/i18n'

/** Shown on a Mac that cannot install its own updates: what to do, and the disk image. */
export function MacManualUpdateNote(): React.JSX.Element {
  const language = getUiLanguageTag()
  return (
    <>
      <p className="text-xs leading-relaxed text-muted-foreground">
        {macManualUpdateNote(language)}
      </p>
      <Button
        variant="default"
        size="sm"
        className="w-full cursor-pointer"
        onClick={() => {
          // The system browser saves the file; the built-in one would only open a tab.
          void window.api.shell
            .openUrl(`${LATEST_RELEASE_DOWNLOAD_URL}/${MAC_DISK_IMAGE_NAME}`)
            .catch((error: unknown) => {
              console.warn('[update-card] failed to open the macOS download:', error)
            })
        }}
      >
        {macManualUpdateDownloadLabel(language)}
      </Button>
    </>
  )
}
