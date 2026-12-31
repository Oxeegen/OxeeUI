import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { getUpdateManifestNamesForPlatform } from '../src/shared/updater/release-channel'

type Workflow = {
  jobs: {
    build: { strategy: { matrix: { include: { platform: string; artifacts: string }[] } } }
    release: { steps: { run?: string }[] }
  }
}

// oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: a wrong shape fails every test below
const workflow = parse(
  readFileSync(resolve('.github/workflows/release-brand.yml'), 'utf8')
) as Workflow

/**
 * The files a running app downloads to learn about a new version, against the files the
 * release workflow publishes.
 *
 * Why: upstream renamed the Windows one to stable.yml and ours kept publishing only
 * latest.yml. The release looked complete, and Windows builds 0.4.310 to 0.4.323 found
 * no update at all.
 */
describe('update manifests', () => {
  const shipped = [
    ['windows', 'win32', 'x64'],
    ['linux', 'linux', 'x64'],
    ['mac', 'darwin', 'arm64']
  ] as const

  it.each(shipped)('%s builds upload every manifest the app reads', (name, platform, arch) => {
    const leg = workflow.jobs.build.strategy.matrix.include.find((it) => it.platform === name)
    const uploaded = leg?.artifacts.trim().split(/\s+/)
    const read = getUpdateManifestNamesForPlatform(platform, arch)
    expect(read.length).toBeGreaterThan(0)
    expect(uploaded).toEqual(expect.arrayContaining(read.map((file) => `dist/${file}`)))
  })

  it('refuses to publish without the Windows and Linux ones', () => {
    const script = workflow.jobs.release.steps.map((step) => step.run ?? '').join('\n')
    const required = /for manifest in (.+); do/.exec(script)?.[1].split(' ')
    // latest.yml is what versions up to 0.4.304 still read.
    expect(required).toEqual(
      expect.arrayContaining([
        'latest.yml',
        ...getUpdateManifestNamesForPlatform('win32', 'x64'),
        ...getUpdateManifestNamesForPlatform('linux', 'x64')
      ])
    )
  })
})
