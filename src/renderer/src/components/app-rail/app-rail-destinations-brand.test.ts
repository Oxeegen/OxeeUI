import { describe, expect, it } from 'vitest'
import { getDefaultSettings } from '../../../../shared/orca-profiles/constants'
import {
  selectShownRailDestinationsKey,
  shownRailDestinationsFromKey
} from './app-rail-destinations'

describe('App rail pages', () => {
  it('leaves out the pages Settings hides, even when their switches are on', () => {
    const settings = {
      ...getDefaultSettings('/home/user'),
      showTasksButton: true,
      showAutomationsButton: true,
      showArtifactsButton: true,
      showPluginsButton: true,
      showMobileButton: true
    }
    expect(shownRailDestinationsFromKey(selectShownRailDestinationsKey({ settings }))).toEqual([
      'tasks',
      'automations'
    ])
  })
})
