## Summary

Adds **Oxee Hermes** as a first-class agent provider in OxeeUI: a duplicate of the Hermes Agent integration, launched through the `oxee-hermes` CLI that the [Oxeegen/OxeeHermes](https://github.com/Oxeegen/OxeeHermes) installer puts on `PATH`, with the Oxeegen app logo as its agent icon.

It is **preselected**: `oxee-hermes` sits at the top of the auto-pick order, so whenever the CLI is installed on a worktree host, the agent picker and quick-start choose Oxee Hermes without any configuration. If it is not installed, selection falls through to the existing order, so nothing changes for users without the fork.

## What is included

- **Catalog**: new `oxee-hermes` `TuiAgent` id, display name "Oxee Hermes", detect/launch commands (`oxee-hermes`, `oxee-hermes --tui`), favicon domain and bundled icon (`src/shared/agent-icons/oxee-hermes.png` from the Oxeegen app icon).
- **Structured chat (ACP)**: `hermes-acp-launch-spec.ts` is refactored into a `hermesLaunchSpec(agent, command)` factory — the fork shares Hermes' HOME layout, ACP dialect, config documents and gateway-plugin session env; only the agent id and CLI name differ. Both `HERMES_LAUNCH_SPEC` (unchanged behavior) and `OXEE_HERMES_LAUNCH_SPEC` are registered.
- **Launch/resume**: Hermes startup-query contract (executable token detection) accepts `oxee-hermes`; resume argv, resumable-agent list, session-history and resume-host-authority capability cover it.
- **Hooks/status/permissions**: hook-event sources, dispatch and routing treat `oxee-hermes` like `hermes`; chat permission modes mirrored; agent kind and status icon tables extended (kind shares `hermes` so telemetry keeps one attribution).
- **Updates**: release channel points at `Oxeegen/OxeeHermes`, update plan `oxee-hermes update`; product naming entry.
- **Setup**: `oxee-hermes model` sign-in command and the fork's setup.exe release URL as install source.
- **Skills/native chat**: CLI skill folder keys and native-chat agent profile mirrored.
- **Docs**: supported agents table row.

## Intentionally out of scope

- **AI Vault session scanner**: Oxee Hermes writes the same `HERMES_HOME` state layout (no env override in the fork's installer), so the existing Hermes scanner already indexes its sessions; they appear under the Hermes label. No duplicate scanner to avoid double-scanning.

## Test plan

- [x] `pnpm run typecheck` — clean across all projects (main, renderer, cli, bot-evals)
- [x] `vitest` on `src/main/hermes`, `src/shared/agent-hook-listener`, `src/shared/agent-launch`, `src/shared/agent-status`, `src/shared/agent-session`, `src/shared/native-chat`, `src/shared/skills`, `src/main/agent-cli-update` — 713 passed / 0 failed
- [ ] Manual: install Oxee Hermes setup.exe, verify picker shows "Oxee Hermes" icoined Oxeegen logo, launches `oxee-hermes --tui`, structured chat works
