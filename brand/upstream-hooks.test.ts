import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * Every place an upstream file reaches into `brand/`.
 *
 * A merge from upstream can drop one of these two ways: by conflicting on the
 * hook line, which is visible, or by rewriting the surrounding block so the hook
 * disappears in a resolution nobody reread. The second is silent, and the symptom
 * is subtle — the app boots, but under upstream's name, or with the hidden
 * Settings sections back, or with the updater pointed at upstream's releases.
 *
 * Each entry is one marker that must survive. Keep this list in step with the
 * table in brand/README.md.
 */
const HOOKS: [file: string, markers: string[]][] = [
  ['electron.vite.config.ts', ['withBrand(']],
  ['config/vite.web.config.ts', ["'@brand': resolve('brand')"]],
  [
    'config/vitest.config.ts',
    ["find: '@brand', replacement: resolve('brand')", "'brand/**/*.test.ts'"]
  ],
  // Lint fails on any test file no runner collects; this row names the brand tests' runner.
  [
    'config/scripts/ci/unit-selection/check-test-file-runners.mjs',
    ["include: ['brand/**/*.test.ts']"]
  ],
  ['tsconfig.json', ['"@brand/*"']],
  ['config/tsconfig.node.json', ['"@brand/*"', '"../brand/**/*"']],
  ['config/tsconfig.web.json', ['"@brand/*"', '"../brand/**/*"']],
  ['config/tsconfig.tc.web.json', ['"@brand/*"', '"../brand/**/*"']],
  [
    'src/main/startup/profile-startup/dev-instance-identity.ts',
    ['BRAND.productName', 'BRAND.appId']
  ],
  ['src/renderer/src/i18n/i18n.ts', ['brandNamePostProcessor', 'BRAND_POST_PROCESS']],
  ['src/main/i18n/main-i18n.ts', ['brandNamePostProcessor', 'BRAND_POST_PROCESS']],
  ['src/renderer/src/assets/main.css', ['brand/assets/brand-theme.css']],
  // Not the @brand alias: shared code compiles without a bundler. See release-repo.test.ts.
  [
    'src/shared/updater/release-channel.ts',
    [
      'MAIN_RELEASE_REPO',
      'LATEST_RELEASE_DOWNLOAD_URL',
      'MAIN_RELEASE_TAG_PREFIX',
      'MAIN_RELEASE_TAG_HREF_RE',
      'MAIN_RELEASE_LATEST_TAG_PATH_RE',
      'selectOwnReleaseTags'
    ]
  ],
  // Tag discovery. Losing the prefix is silent and total: every release this
  // product publishes stops looking like a version, the inherited upstream tags
  // in this repo win instead, and every update check ends in "not ready".
  // src/main/updater/releases/updater-prerelease-feed-brand-tags.test.ts is the
  // regression test.
  // The feed reader moved into the readiness module upstream; the prerelease feed
  // keeps re-exporting the brand-aware normalizer its callers import.
  ['src/main/updater/releases/updater-prerelease-feed.ts', ['export { normalizeTagToVersion }']],
  // The releases feed reader. Upstream wrote its own feed and tag pattern here, so
  // every update would have been found among another product's releases.
  [
    'src/main/updater/releases/updater-release-feed-fetch.ts',
    ['MAIN_RELEASE_REPO', 'MAIN_RELEASE_TAG_HREF_RE', 'selectOwnReleaseTags']
  ],
  // The readiness probe checks a release's installers exist before offering it;
  // upstream's download base would have probed another product's assets.
  ['src/main/updater/releases/updater-release-readiness.ts', ['MAIN_RELEASE_REPO']],
  // The stable fallback's Latest-release lookup; upstream's literal resolves another
  // product's tag. updater-latest-stable-brand.test.ts drives it.
  [
    'src/main/updater/releases/updater-latest-stable-release.ts',
    ['MAIN_RELEASE_REPO', 'MAIN_RELEASE_LATEST_TAG_PATH_RE']
  ],
  [
    'src/renderer/src/components/settings/navigation/useSettingsNavigationMetadata.ts',
    ['isBrandSettingsSectionHidden']
  ],
  // The Experimental page is offered, minus the rows that cannot work here.
  [
    'src/renderer/src/components/settings/advanced/experimental-search.ts',
    ['!isBrandExperimentHidden(key)']
  ],
  [
    'src/renderer/src/components/settings/advanced/ExperimentalPane.tsx',
    ["!isBrandExperimentHidden('slackQuestionCards')", "!isBrandExperimentHidden('bunAotRuntime')"]
  ],
  // Bots are off: the sidebar switches and their announcement must not offer them.
  [
    'src/renderer/src/components/settings/appearance/SidebarSectionsSetting.tsx',
    ['offeredSidebarSections(controls)']
  ],
  [
    'src/renderer/src/components/sidebar/SidebarSectionMenus.tsx',
    ['offeredSidebarSections(controls)']
  ],
  [
    'src/renderer/src/components/sidebar/sections-intro/SidebarSectionsIntroHost.tsx',
    ['IS_BOTS_SECTION_OFFERED &&']
  ],
  // Recognizes this app's own install folder, so an update follows a moved install.
  [
    'src/main/updater/lifecycle/windows-update-install-directory.ts',
    ['BRAND.productName', 'BRAND.executableName']
  ],
  // Keeps the packaged and dev profiles out of upstream's %APPDATA%/orca, so an
  // installed Orca and an installed OxeeUI do not share one settings store and
  // one daemon endpoint. Losing this hook is silent: the app still boots, just
  // into the other product's profile.
  ['src/main/startup/configure-process.ts', ['BRAND.artifactSlug']],
  // Plain-node dev path: these run outside the bundler, so they read the brand
  // JSON rather than resolving the @brand alias.
  [
    'config/scripts/development/electron-bundle-cache/dev-electron-bundle-identity.mjs',
    ['brand.config.json', 'brand.productName']
  ],
  ['config/scripts/development/launch/run-electron-vite-dev.mjs', ['BRAND_PRODUCT_NAME']],
  // Accepts the branded AppImage filename. Losing this fails the Linux release
  // build outright, at the very last step, after everything has compiled.
  [
    'config/scripts/desktop-distribution/appimage/static-appimage-package-contract.cjs',
    ['brand.artifactSlug']
  ],
  // The app that owns the terminals on a Mac; macOS names it in permission prompts.
  [
    'config/scripts/macos/terminal-host-bundle/macos-terminal-host-bundle.cjs',
    [
      '`${brand.productName} Agents`',
      'CFBundleDisplayName: MAC_TERMINAL_HOST_DISPLAY_NAME',
      '...rebrandPlistValue(usageDescriptions)'
    ]
  ],
  // The window title, which is what the OS taskbar and window switcher show.
  // It never passes through i18next, so the render-time swap cannot reach it.
  ['config/vite.web.config.ts', ['brandHtmlTitle']],
  ['src/main/window/createMainWindow.ts', ['BRAND.productName']],
  ['src/main/window/dashboard-popout-window.ts', ['BRAND.productName']],
  ['src/main/window/main-window/main-window-close-lifecycle.ts', ['BRAND.productName']],
  // OS notifications built from literals: the i18n rebrand never sees them, so
  // the Settings test button announced upstream's name.
  ['src/main/notifications/notification-options.ts', ['brandTestNotification']],
  ['src/main/ipc/notifications/notification-permission-probe.ts', ['BRAND.productName']],
  // The appearance layer a fresh profile starts with. Relative import, not the
  // @brand alias: shared code is compiled by plain tsc for the packaged CLI.
  ['src/shared/orca-profiles/constants.ts', ['../settings/brand-default-settings']],
  // Material Icon Theme icons. Files resolve in the one shared helper, folders in
  // the one FolderIcon component every tree row draws. Losing either is silent:
  // the trees just go back to grey glyphs.
  ['src/renderer/src/lib/file-icons/file-type-icons.ts', ['getBrandFileIcon']],
  ['src/renderer/src/components/icons/FileTypeIcon.tsx', ['BrandFolderIcon']],
  // The updater's fallback feed. brand/updater-feed.test.ts also fails on any
  // upstream release URL anywhere in shipped code, which catches new call sites.
  ['src/main/updater/lifecycle/updater-setup.ts', ['LATEST_RELEASE_DOWNLOAD_URL']],
  // App icon: OxeeUI offers only its own mark. Losing the load hook lets a
  // profile carried over from upstream keep upstream's artwork as the app icon.
  [
    'src/main/persistence/loading-store/profile-loading/normalize-loaded-global-settings.ts',
    ['resolveBrandAppIconId']
  ],
  [
    'src/renderer/src/components/settings/appearance/AppearancePane.tsx',
    ['IS_APP_ICON_CHOICE_OFFERED']
  ],
  [
    'src/renderer/src/components/settings/appearance/appearance-search.ts',
    ['IS_APP_ICON_CHOICE_OFFERED']
  ],
  // Mac builds without a Developer ID signature announce updates but cannot install
  // them. Losing either main hook starts a download that always fails at the end.
  ['src/main/updater/updater-events.ts', ['...announceOnlyFields(']],
  [
    'src/main/updater/lifecycle/updater-download-install.ts',
    ['!isManualMacUpdateBuild()', 'if (isManualMacUpdateBuild())']
  ],
  [
    'src/renderer/src/components/maintenance/update-card/UpdateAvailableCardContent.tsx',
    ['<MacManualUpdateNote />']
  ],
  [
    'src/renderer/src/components/settings/updates/update-status-details-text.ts',
    ['macManualUpdateNote']
  ],
  // macOS keys these by bundle id. With upstream's id the app reads another app's
  // notification settings, and held keys stop repeating in the terminal.
  ['src/main/notifications/macos-notification-bundle-id.ts', ['BRAND.appId']],
  ['src/main/window/desktop-integration/macos-press-and-hold-default.ts', ['BRAND.appId']],
  ['src/main/macos-permissions/macos-tcc-prompt-watch.ts', ['BRAND.appId']],
  // The App rail has its own buttons for pages Settings hides, on by default for new
  // profiles, and a sign-in row for upstream's cloud account.
  [
    'src/renderer/src/components/app-rail/app-rail-destinations.ts',
    ['if (isBrandSettingsSectionHidden(id))']
  ],
  ['src/renderer/src/components/app-rail/AppRail.tsx', ['OFFERED_RAIL_DESTINATION_IDS.filter(']],
  [
    'src/renderer/src/components/app-rail/AppRailAccountMenuContent.tsx',
    ["!isBrandSettingsSectionHidden('orca-account')"]
  ],
  // The helper only answers apps on this list; Swift cannot read brand.config.json.
  [
    'native/computer-use-macos/Sources/OrcaComputerUseMacOSCore/TrustedOrcaApplication.swift',
    ['com.oxeegen.oxeeui']
  ]
]

describe('upstream hooks', () => {
  it.each(HOOKS)('%s still reaches into brand/', (file, markers) => {
    const source = readFileSync(resolve(file), 'utf8')
    const missing = markers.filter((marker) => !source.includes(marker))
    expect(missing).toEqual([])
  })

  it('covers every hook the README documents', () => {
    const readme = readFileSync(resolve('brand/README.md'), 'utf8')
    const documented = HOOKS.map(([file]) => file).filter((file) => !readme.includes(file))
    expect(documented).toEqual([])
  })
})

describe('packaging', () => {
  // Why: Orca is MIT and the notice has to travel with the product. The files
  // list is exclusion-based, so LICENSE ships unless something excludes it —
  // this fails if a merge ever adds that exclusion.
  it('keeps LICENSE in the packaged app', () => {
    const config = readFileSync(resolve('config/electron-builder.config.cjs'), 'utf8')
    const filesBlock = config.slice(config.indexOf('files: ['), config.indexOf('asarUnpack'))
    expect(filesBlock).not.toMatch(/!.*LICENSE/)
  })

  it('credits both this fork and upstream in the copyright', () => {
    const brand = JSON.parse(readFileSync(resolve('brand/config/brand.config.json'), 'utf8'))
    expect(brand.copyright).toContain(brand.author)
    expect(brand.copyright).toContain('Lovecast')
    expect(brand.copyright).toContain('MIT')
  })
})
