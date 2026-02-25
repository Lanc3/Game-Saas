import type { DungeonLayout } from '@prisma/client'

import {
  dungeonLayouts,
  dungeonLayout,
  createDungeonLayout,
  updateDungeonLayout,
  deleteDungeonLayout,
} from './dungeonLayouts'
import type { StandardScenario } from './dungeonLayouts.scenarios'

// Generated boilerplate tests do not account for all circumstances
// and can fail without adjustments, e.g. Float.
//           Please refer to the RedwoodJS Testing Docs:
//       https://redwoodjs.com/docs/testing#testing-services
// https://redwoodjs.com/docs/testing#jest-expect-type-considerations

describe('dungeonLayouts', () => {
  scenario('returns all dungeonLayouts', async (scenario: StandardScenario) => {
    const result = await dungeonLayouts()

    expect(result.length).toEqual(Object.keys(scenario.dungeonLayout).length)
  })

  scenario(
    'returns a single dungeonLayout',
    async (scenario: StandardScenario) => {
      const result = await dungeonLayout({ id: scenario.dungeonLayout.one.id })

      expect(result).toEqual(scenario.dungeonLayout.one)
    }
  )

  scenario('creates a dungeonLayout', async (scenario: StandardScenario) => {
    const result = await createDungeonLayout({
      input: {
        campaignId: scenario.dungeonLayout.two.campaignId,
        key: 'String',
        name: 'String',
        width: 3629058,
        height: 7486162,
        gridJson: 'String',
        updatedAt: '2026-02-18T21:48:45.121Z',
      },
    })

    expect(result.campaignId).toEqual(scenario.dungeonLayout.two.campaignId)
    expect(result.key).toEqual('String')
    expect(result.name).toEqual('String')
    expect(typeof result.width).toEqual('number')
    expect(typeof result.height).toEqual('number')
    expect(result.gridJson).toEqual('String')
    expect(result.updatedAt).toBeTruthy()
  })

  scenario('updates a dungeonLayout', async (scenario: StandardScenario) => {
    const original = (await dungeonLayout({
      id: scenario.dungeonLayout.one.id,
    })) as DungeonLayout
    const result = await updateDungeonLayout({
      id: original.id,
      input: { key: 'String2' },
    })

    expect(result.key).toEqual('String2')
  })

  scenario('deletes a dungeonLayout', async (scenario: StandardScenario) => {
    const original = (await deleteDungeonLayout({
      id: scenario.dungeonLayout.one.id,
    })) as DungeonLayout
    const result = await dungeonLayout({ id: original.id })

    expect(result).toEqual(null)
  })
})
