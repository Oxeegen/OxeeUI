# brand/

Everything specific to the OxeeUI fork of upstream Orca lives here. The goal is a
small, stable diff against `upstream/main`: upstream files carry only thin hooks
that read from this directory, so merges stay mechanical.

## Layout

| Path                                 | Purpose                                                                             |
| ------------------------------------ | ----------------------------------------------------------------------------------- |
| `config/brand.config.json`           | Declarative source of truth: product name, appId, executable names, publish target. |
| `config/brand.ts`                    | Typed accessor (`BRAND`, `IS_REBRANDED`). Import via the `@brand` alias.            |
| `i18n/rebrand.ts`                    | Rewrites the upstream product name in user-visible copy at render time.             |
| `assets/icon.svg`                    | App icon: the banded mark. Generated — do not hand-edit.                            |
| `assets/icon-dev.svg`                | Same mark drained of chroma. This is what `pnpm dev` shows.                         |
| `assets/icon-mono.svg`               | Flat-white cut, for the titlebar and any inverted slot.                             |
| `settings/hidden-sections.ts`        | Settings sections removed from the sidebar and the Cmd+J palette.                   |
| `settings/app-icons.ts`              | App icons offered in Appearance (only the OxeeUI mark).                             |
| `ci/upstream-workflow-guard.ts`      | Guard expression and the fork-owned workflow allowlist.                             |
| `upstream-hooks.test.ts`             | Fails when an upstream file stops reaching into `brand/`.                           |
| `assets/brand-theme.css`             | Token overrides layered on `src/renderer/src/assets/main.css`.                      |
| `assets/readme/feature-wall/`        | Screenshots the OxeeUI README embeds. Upstream deleted them in v1.4.204 (#20416).   |
| `file-icons/`                        | Material Icon Theme file and folder icons. `material-icon-map.json` is generated.   |
| `scripts/generate-file-icon-map.mjs` | Rebuilds the icon map from the pinned `material-icon-theme` devDependency.          |
| `scripts/generate-marks.mjs`         | Draws both marks from the shared circle geometry.                                   |
| `scripts/rasterize-marks.mjs`        | Renders `icon.svg` to a 1024px PNG through Chromium.                                |
| `scripts/apply-brand-assets.mjs`     | Copies brand assets over the upstream files that read them by fixed path.           |

`config/electron-builder.brand.cjs` sits in `config/` (not here) because
electron-builder resolves sibling paths like `config/nsis/` relative to itself.

## The hooks in upstream files

A couple of dozen lines in all. If a merge conflicts, these are the places to
re-apply. `upstream-hooks.test.ts` fails when any of them stops reaching into
`brand/`, which is the check that catches a hook lost to a silent resolution
rather than a visible conflict.

| File                                                                                                                                                                                                                           | Hook                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `electron.vite.config.ts`                                                                                                                                                                                                      | `withBrand()` adds the `@brand` alias to the main and renderer bundles and rewrites every HTML `<title>`.                                                                                                                                      |
| `config/vite.web.config.ts`, `config/vitest.config.ts`                                                                                                                                                                         | Same alias for the web build and tests.                                                                                                                                                                                                        |
| `config/scripts/ci/unit-selection/check-test-file-runners.mjs`                                                                                                                                                                 | Names `config/vitest.config.ts` as the runner for `brand/**/*.test.ts`, so lint's every-test-is-collected gate passes.                                                                                                                         |
| `tsconfig.json`, `config/tsconfig.node.json`                                                                                                                                                                                   | `@brand/*` path mapping and `brand/**/*` includes.                                                                                                                                                                                             |
| `config/tsconfig.web.json`, `config/tsconfig.tc.web.json`                                                                                                                                                                      | Same, for the renderer and typecheck projects.                                                                                                                                                                                                 |
| `src/main/startup/profile-startup/dev-instance-identity.ts`                                                                                                                                                                    | `BASE_APP_NAME` / `BASE_APP_USER_MODEL_ID` read from `BRAND`.                                                                                                                                                                                  |
| `src/renderer/src/i18n/i18n.ts`, `src/main/i18n/main-i18n.ts`                                                                                                                                                                  | Register the brand-name post-processor.                                                                                                                                                                                                        |
| `src/renderer/src/assets/main.css`                                                                                                                                                                                             | `@import` of `brand-theme.css`.                                                                                                                                                                                                                |
| `src/shared/updater/release-channel.ts`                                                                                                                                                                                        | `MAIN_RELEASE_REPO` derived from the brand publish target, plus `MAIN_RELEASE_TAG_PREFIX` (this product tags releases `oxeeui-v<version>`).                                                                                                    |
| `src/main/updater/releases/updater-prerelease-feed.ts`                                                                                                                                                                         | Re-exports the brand-aware `normalizeTagToVersion` from `release-channel.ts` in place of upstream's `v`-only copy, so `oxeeui-v` tags parse as versions.                                                                                       |
| `src/main/updater/releases/updater-release-feed-fetch.ts`                                                                                                                                                                      | Releases feed derived from `MAIN_RELEASE_REPO`; the Atom tag pattern and the own-tags filter (`MAIN_RELEASE_TAG_HREF_RE`, `selectOwnReleaseTags`) come from `release-channel.ts`, so the feed reads this repo's releases.                      |
| `src/main/updater/releases/updater-release-readiness.ts`                                                                                                                                                                       | Release download base derived from `MAIN_RELEASE_REPO`, so the installer readiness probe checks this repo's assets.                                                                                                                            |
| `src/main/updater/releases/updater-latest-stable-release.ts`                                                                                                                                                                   | The stable fallback's `/releases/latest` URL derived from `MAIN_RELEASE_REPO`, and its redirect pattern is `MAIN_RELEASE_LATEST_TAG_PATH_RE`, so it resolves this repo's Latest release.                                                       |
| `src/renderer/src/components/settings/navigation/useSettingsNavigationMetadata.ts`                                                                                                                                             | Filters hidden sections out of the sidebar and Cmd+J.                                                                                                                                                                                          |
| `src/renderer/src/components/settings/advanced/experimental-search.ts`, `src/renderer/src/components/settings/advanced/ExperimentalPane.tsx`                                                                                   | Leaves out the experiments that cannot work here (`brand/settings/experiments.ts`).                                                                                                                                                            |
| `src/renderer/src/components/settings/appearance/SidebarSectionsSetting.tsx`, `src/renderer/src/components/sidebar/SidebarSectionMenus.tsx`, `src/renderer/src/components/sidebar/sections-intro/SidebarSectionsIntroHost.tsx` | Keeps Bots out of the sidebar section switches, and skips the announcement that presents them.                                                                                                                                                 |
| `src/main/updater/lifecycle/windows-update-install-directory.ts`                                                                                                                                                               | Recognizes the branded executable and uninstaller, so updates follow a moved install.                                                                                                                                                          |
| `src/main/startup/configure-process.ts`                                                                                                                                                                                        | Brand-slugged userData dir, packaged and dev.                                                                                                                                                                                                  |
| `config/scripts/development/electron-bundle-cache/dev-electron-bundle-identity.mjs`                                                                                                                                            | Dev bundle id and display name from the brand JSON.                                                                                                                                                                                            |
| `config/scripts/development/launch/run-electron-vite-dev.mjs`                                                                                                                                                                  | Dev window/Dock title from the brand JSON.                                                                                                                                                                                                     |
| `config/scripts/desktop-distribution/appimage/static-appimage-package-contract.cjs`                                                                                                                                            | Accepts the branded AppImage filename.                                                                                                                                                                                                         |
| `config/scripts/macos/terminal-host-bundle/macos-terminal-host-bundle.cjs`                                                                                                                                                     | Names the app that owns the terminals on a Mac, as shown in permission prompts.                                                                                                                                                                |
| `config/vite.web.config.ts`                                                                                                                                                                                                    | `brandHtmlTitle()` rewrites every HTML `<title>`.                                                                                                                                                                                              |
| `src/main/window/createMainWindow.ts`                                                                                                                                                                                          | Window title before the renderer sets `document.title`.                                                                                                                                                                                        |
| `src/main/window/dashboard-popout-window.ts`                                                                                                                                                                                   | Pop-out dashboard window title.                                                                                                                                                                                                                |
| `src/main/window/main-window/main-window-close-lifecycle.ts`                                                                                                                                                                   | Tray-minimize notification title.                                                                                                                                                                                                              |
| `src/main/notifications/notification-options.ts`, `src/main/ipc/notifications/notification-permission-probe.ts`                                                                                                                | Test and permission-probe notifications titled with `BRAND.productName` (the test copy via `src/main/notifications/brand-test-notification.ts`).                                                                                               |
| `src/shared/orca-profiles/constants.ts`                                                                                                                                                                                        | Layers `BRAND_DEFAULT_SETTINGS` over upstream's defaults.                                                                                                                                                                                      |
| `src/renderer/src/lib/file-icons/file-type-icons.ts`                                                                                                                                                                           | Material Icon Theme file icons via `getBrandFileIcon`.                                                                                                                                                                                         |
| `src/renderer/src/components/icons/FileTypeIcon.tsx`                                                                                                                                                                           | `BrandFolderIcon` in `FolderIcon`, which every folder row in the app draws.                                                                                                                                                                    |
| `src/main/updater/lifecycle/updater-setup.ts`                                                                                                                                                                                  | Initial update feed from `LATEST_RELEASE_DOWNLOAD_URL`. The stable fallback in `updater-release-feed.ts` pins the tag that `fetchLatestStableReleaseTag` (in `updater-latest-stable-release.ts`) resolves from this repo's `/releases/latest`. |
| `src/main/persistence/loading-store/profile-loading/normalize-loaded-global-settings.ts`                                                                                                                                       | Maps an app icon OxeeUI does not offer to its own mark.                                                                                                                                                                                        |
| `src/renderer/src/components/settings/appearance/AppearancePane.tsx`, `src/renderer/src/components/settings/appearance/appearance-search.ts`                                                                                   | Hides the App Icon picker and its search entry.                                                                                                                                                                                                |
| `src/renderer/src/components/app-rail/app-rail-destinations.ts`, `src/renderer/src/components/app-rail/AppRail.tsx`, `src/renderer/src/components/app-rail/AppRailAccountMenuContent.tsx`                                      | Keeps pages and the account that Settings hides off the App rail.                                                                                                                                                                              |
| `src/main/updater/updater-events.ts`, `src/main/updater/lifecycle/updater-download-install.ts`                                                                                                                                 | Mac builds without a Developer ID signature announce updates and never download one (`src/main/updater/mac-install/mac-manual-update-build.ts`).                                                                                               |
| `src/renderer/src/components/maintenance/update-card/UpdateAvailableCardContent.tsx`, `src/renderer/src/components/settings/updates/update-status-details-text.ts`                                                             | On those builds, offers the disk image and explains the manual update.                                                                                                                                                                         |
| `src/main/notifications/macos-notification-bundle-id.ts`, `src/main/window/desktop-integration/macos-press-and-hold-default.ts`, `src/main/macos-permissions/macos-tcc-prompt-watch.ts`                                        | macOS keys notification settings, key repeat and permission prompts by bundle id.                                                                                                                                                              |
| `native/computer-use-macos/Sources/OrcaComputerUseMacOSCore/TrustedOrcaApplication.swift`                                                                                                                                      | Lets the packaged app talk to its own helper.                                                                                                                                                                                                  |

## Why the product name is swapped at runtime

The five locale catalogs under `src/renderer/src/i18n/locales/` carry ~670
occurrences of the upstream product name. Rewriting them would conflict on every
upstream merge and break the catalog gates (`verify:localization-catalog`,
`locale-english-regression`, the translation-policy suites), which all assert
against upstream values. The post-processor leaves every catalog byte identical
and swaps the name as strings are rendered.

Only the capitalized standalone word is matched. Lowercase `orca` is load-bearing
— the CLI binary, `orca.yaml`, `~/.orca`, reverse-proxy paths — and `ORCA_*` env
vars must survive verbatim. Both are untouched by the case-sensitive match.

## The mark

One circle, cut by two vertical entailles and two horizontal entrefers. Every
proportion is a fraction of the diameter, taken from the Oxeegen mark:

| Element             | Width                                       |
| ------------------- | ------------------------------------------- |
| Arc latéral         | `0.303 D`                                   |
| Entaille verticale  | `0.122 D`                                   |
| Barre centrale      | `0.149 D`                                   |
| Entrefer horizontal | `38` — deliberately finer than the entaille |

The banded mark splits each arc in two at `2/3 · 1/3` on the left and `1/3 · 2/3`
on the right. That inversion replaces mirror symmetry with rotational symmetry —
the halves match at 180°, nothing repeats horizontally — and the long band sits
top-left so the diagonal runs with the gloss instead of against it. Flipping the
direction is the two fractions in `MARKS.icon`.

Pieces are emitted as exact outlines (arc plus line segments), not as a circle
behind a clip rectangle: the light edge has to run along the straight cuts too,
and a clip strips the stroke from exactly those sides.

**Three files, two marks.** `app-icon.ts` resolves the `classic` icon to
`resources/icon-dev.png` whenever `is.dev`, so a dev run never displays
`icon.png`. `icon-dev.svg` keeps upstream's dev/prod distinction — same geometry,
no chroma — rather than dropping it. The two alternate icons the Settings picker
offers (`resources/app-icons/orca-*.png`) are still upstream artwork; only the
default `classic` entry is branded.

**One mark everywhere.** Below roughly 24px the banded arcs thin out and the
cuts get muddy — inherent to slicing a crescent, and no tuning fixes it. The
parent's three slices held that size better, but running two marks costs more in
recognition than the sharpness it buys back, so the banded mark takes every slot:
app icon, dock, installer, and the titlebar via `icon-mono.svg`.

If the titlebar ever proves unreadable in practice, the three-slice geometry is
in this file's history at `59f2c87a1b`.

```bash
pnpm run brand:marks   # redraw both SVGs after changing the geometry
pnpm run brand:icon    # rasterize icon.svg to a 1024px PNG
pnpm run brand:assets  # copy everything into the upstream paths
```

`rasterize-marks.mjs` drives Playwright's Chromium, already a dev dependency for
the e2e suite. If it is missing, run `pnpm exec playwright install chromium`.

`apply-brand-assets.mjs` overwrites upstream files in place rather than aliasing
them, because `resources/logo.svg` is imported by relative path from five modules
and the app icons are read off disk by electron-builder, never through the bundler.
Those destinations are tracked upstream, so `git merge upstream/main` can conflict
on them — resolve with `git checkout --ours <path>` and re-run `pnpm run brand:assets`.

electron-builder derives `.ico` and the Linux sizes from the 1024px PNG at package
time. macOS gets a real `resources/build/icon.icns`, drawn on Apple's 824/1024 icon
grid by `rasterize-marks.mjs`, because the nested helper apps read that exact file.

## Building

```bash
pnpm run build:linux:brand
```

`build:win:brand` and `build:mac:brand` are the other targets. All three run
`brand:assets` first and pass `--publish never`.

Linux is AppImage-only on purpose. The deb/rpm targets carry an `orca-ide` package
name, a PATH symlink, and after-install hooks wired to that name; rebranding those
safely is its own change.

macOS is Apple silicon only and must be built on a Mac. `brand/scripts/mac-package-identity.cjs`
renames what upstream spells out in the staged app (permission texts, helper apps,
the bundled command) before upstream's own hook signs it, and
`brand/scripts/verify-mac-package.mjs` checks the result and starts the app.

`BRAND_VERSION` overrides the packaged version, e.g. from a release tag.

## Releasing

Push an `oxeeui-vX.Y.Z` tag. `.github/workflows/release-brand.yml` builds Windows,
Linux and macOS in parallel, then publishes one GitHub Release on this fork. Running
the workflow by hand from a branch builds and checks all three without publishing.

```bash
git tag -a oxeeui-v0.1.0 -m "First branded build"
git push origin oxeeui-v0.1.0
```

The tag is the source of truth: its name sets `BRAND_VERSION`, which sets
`extraMetadata.version`, so the packaged app reports the tag's version rather than
upstream's `package.json`. Versions are numbered independently of Orca — upstream
bumps `package.json` 618 times in six months and tracking that would put our tags
on their cadence for no benefit. An annotated tag's message becomes the release
notes.

The release job refuses to publish when `latest.yml` or `latest-linux.yml` is
missing. Without those manifests the release exists but no installed client can
ever see it, which is worse than a failed build.

A failed Mac leg does not hold the release back: Windows and Linux publish, and
re-running the failed job adds the Mac files to the same release.

**The Mac app is ad-hoc signed.** There is no Developer ID certificate yet, so
Gatekeeper asks the user to allow the first launch, and macOS refuses in-app
updates: the update card offers the disk image instead. Turning on real signing
means adding the certificate and notarization key as Actions secrets, passing them
to the packager, replacing the `mac` identity block in
`config/electron-builder.brand.cjs`, and setting `macDeveloperIdSigned` in
`brand.config.json`. Upstream's `ORCA_MAC_RELEASE` path cannot be reused as is: it
checks for upstream's own team id.

## Merging from upstream

```bash
pnpm run brand:verify
```

Run it after every merge. It checks that the brand assets are still applied, that
every hook listed above still reaches into `brand/`, that no hidden Settings
section was renamed out from under us, that every upstream workflow job is still
guarded, and that the rebrand still leaves the technical identifiers alone.

The hooks table is the map for a conflicted merge. `upstream-hooks.test.ts` fails
when a hook disappears — including the silent case where a conflict resolution
rewrites the surrounding block and drops it. The symptom would otherwise be
subtle: the app boots, just under upstream's name, or with the updater pointed at
upstream's releases.

## Known gaps

Both are macOS-only and self-consistent — they use upstream's bundle id where the
real one is now `com.oxeegen.oxeeui`.

- The terminal helper inside the Mac app is still called `Orca Agents.app`. Upstream
  repeats that name in the daemon's path checks. An ad-hoc signed app does not use
  the helper: it cannot satisfy the app's signature requirement, so terminals run
  from the app's own runtime.
- `src/shared/local-build-compatibility-contract.{ts,json}` stamps upstream's
  appId into local dev builds. Both sides compare the same constant so the feature
  works, but an upstream Orca local build would read as compatible with this app.

## Settings pruning

`brand/settings/hidden-sections.ts` removes 14 Settings sections. Four reach an
upstream first-party service and are not merely off-brand — a fork build would
authenticate with someone else's OAuth client (`orca-account`), or publish to or
connect through someone else's host (`artifacts`, `plugins`, `bots`). Three are
development and first-run scaffolding. Seven are capabilities outside what this
product ships.

The filter lives in the `useSettingsNavigationMetadata` hook, not in
`buildSettingsNavigationMetadata`. Both the Settings sidebar and the Cmd+J palette
read the hook, so one line covers both surfaces while upstream's own metadata
tests keep asserting upstream's full registry and never need touching.

**This removes entry points, not capabilities.** A hidden feature is still
compiled in and often still reachable from its own UI — browser tabs, mobile
pairing, and voice each have surfaces of their own. Anything that must be
genuinely unavailable needs a real gate. Deep links into a hidden pane are safe:
Settings already falls back to the first visible section when the active one is
not in the nav (the `visibleSectionIds` effect in `Settings.tsx`).

`hidden-sections.test.ts` asserts every hidden id still exists in the upstream
registry, so a rename upstream fails loudly instead of quietly restoring a pane.

**Bots are switched off, not only hidden.** `botsEnabled: false` in
`src/shared/settings/brand-default-settings.ts` turns off upstream's own switch,
which gates every bot surface (sidebar, feature tip, menus, deep links and the
connector connection); hiding the `bots` page removes the only place to turn it
back on. Profiles saved before bots existed lack the key and load the default;
`src/main/persistence-brand-bots-off.test.ts` drives that load path.

## GitHub Actions

Upstream ships 28 workflows and 16 fire on `push`, `pull_request`, or `schedule`.
This is a real GitHub fork of `stablyai/orca`, public, with Actions enabled — so
without a guard the first push would start macOS build matrices, Windows e2e
suites, and mobile release jobs on our quota for no benefit.

Every one of the 57 jobs carries `if: github.repository == 'stablyai/orca'`. That
is upstream's own fork-protection idiom: six of their jobs already used that exact
expression. Jobs resolve and then skip, and skipped jobs bill nothing.

**Guarding rather than deleting was measured, not assumed.** Upstream changed
`.github/workflows` 232 times in six months. A deleted workflow conflicts on every
one of those commits that touches it; a guarded one merges cleanly unless the edit
lands on the guard line. Deleting also broke the 17 upstream test files that read
these workflows, costing 87 tests and two edits to `reliability-gates.jsonc`.
Guarding cost four assertions relaxed from `toBe` to `toContain` and no coverage
at all — the suite still runs its full 756 tests.

**The guard only takes effect once it is on `main`.** `pull_request` evaluates
the workflow from the merged base+head, so a guard on a feature branch already
applies there. `pull_request_target` and `schedule` do not: they run the workflow
as it exists on the base branch. Until this lands on `main`, those two keep
executing upstream's unguarded definitions — which is why the fork accumulated
failing scheduled E2E and Terminal Perf runs before any of this existed. Nothing
in a branch can prevent that; merging is the fix.

**On every upstream merge, re-apply the guard to anything new.** A conflict on the
guard line is the visible case. The dangerous one is silent: a workflow or job
added upstream after we guarded arrives as a clean add with no conflict.
`brand/ci/upstream-workflow-guard.test.ts` fails on any unguarded job, so both
paths surface as a red test rather than a CI bill.

## Not yet branded

Code signing. Windows shows a SmartScreen warning on every install and macOS asks
the user to allow the first launch. Both need certificates, which is a purchasing decision, not a
code one. `signtoolOptions` is already cleared from the branded packager config —
upstream's points at their SignPath identity, which would make the updater reject
our own artifacts.

Forced and locked configuration is not wired. Defaults belong in
`getDefaultPersistedState()` in `src/shared/orca-profiles/constants.ts`; locking a key further
needs it re-applied in the save handler at `src/main/ipc/settings/settings.ts` and rendered
read-only through a helper.

The two alternate icons in the Settings picker (`resources/app-icons/orca-*.png`)
are still upstream artwork; only the default `classic` entry is branded.

Telemetry needs no work: `ORCA_BUILD_IDENTITY` and `ORCA_POSTHOG_WRITE_KEY` are
substituted at compile time only by upstream's release CI, so any fork build
resolves them to `null` and the transport short-circuits.
