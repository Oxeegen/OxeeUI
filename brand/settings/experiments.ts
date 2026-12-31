/**
 * Rows OxeeUI leaves off the Experimental settings page. The page itself is offered.
 *
 * A row belongs here when its switch cannot do anything useful in this product.
 */
export const HIDDEN_EXPERIMENTS = [
  // Downloads `orca-runtime-*` from this product's own releases, which carry no such file.
  'bunAotRuntime'
] as const

export type HiddenExperiment = (typeof HIDDEN_EXPERIMENTS)[number]

const HIDDEN = new Set<string>(HIDDEN_EXPERIMENTS)

export function isBrandExperimentHidden(key: string): boolean {
  return HIDDEN.has(key)
}
