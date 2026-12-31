/**
 * Settings sections OxeeUI removes.
 *
 * The registry backs both the Settings sidebar and the Cmd+J palette. Upstream
 * declares its sections across `settings/navigation/settings-navigation-*.ts`
 * and assembles them in `useSettingsNavigationMetadata.ts`; the filter is applied
 * in the hook the UI consumes rather than in any builder — so upstream's own
 * tests keep asserting upstream's full registry and never need touching.
 *
 * This removes entry points, not capabilities. A hidden feature is still
 * compiled in and may stay reachable from its own UI. Anything that must be
 * genuinely unavailable needs a real gate, not an entry in this list.
 */

/**
 * Reaches an upstream first-party service. These are not merely off-brand: a
 * fork build authenticates with someone else's OAuth client or publishes to
 * someone else's host.
 */
const UPSTREAM_SERVICES = [
  // OAuth against stablyai's cloud, with their production client id baked into
  // packaged builds (profile-cloud-auth-config.ts).
  'orca-account',
  // Publishes to share.onorca.dev (artifact-cloud-config.ts).
  'artifacts',
  // Marketplace defaults to the stablyai/orca-plugins catalog.
  'plugins',
  // Bots: connectors and share links go through stablyai's cloud
  // (connector-origin.ts, app.orca.dev) under an upstream account. The page
  // holds the on switch, so hiding it keeps the brand default (off) in place.
  'bots'
]

/**
 * Development and first-run scaffolding a shipped product has no use for.
 * The Experimental page is offered; `experiments.ts` lists the rows it leaves out.
 */
const NOT_SHIPPED = ['setup-guide', 'dev']

/** Capabilities outside what OxeeUI ships: agents, git, and the terminal. */
const OUT_OF_SCOPE = [
  'mobile',
  'mobile-emulator',
  'computer-use',
  'browser',
  'voice',
  'linear',
  'servers'
]

export const HIDDEN_SETTINGS_SECTIONS: readonly string[] = [
  ...UPSTREAM_SERVICES,
  ...NOT_SHIPPED,
  ...OUT_OF_SCOPE
]

const HIDDEN = new Set(HIDDEN_SETTINGS_SECTIONS)

export function isBrandSettingsSectionHidden(id: string): boolean {
  return HIDDEN.has(id)
}
