import type { TravelPath } from '@prisma/client'

import {
  travelPaths,
  travelPath,
  createTravelPath,
  updateTravelPath,
  deleteTravelPath,
} from './travelPaths'
import type { StandardScenario } from './travelPaths.scenarios'

// Generated boilerplate tests do not account for all circumstances
// and can fail without adjustments, e.g. Float.
//           Please refer to the RedwoodJS Testing Docs:
//       https://redwoodjs.com/docs/testing#testing-services
// https://redwoodjs.com/docs/testing#jest-expect-type-considerations

describe('travelPaths', () => {
  scenario('returns all travelPaths', async (scenario: StandardScenario) => {
    const result = await travelPaths()

    expect(result.length).toEqual(Object.keys(scenario.travelPath).length)
  })

  scenario(
    'returns a single travelPath',
    async (scenario: StandardScenario) => {
      const result = await travelPath({ id: scenario.travelPath.one.id })

      expect(result).toEqual(scenario.travelPath.one)
    }
  )

  scenario('creates a travelPath', async (scenario: StandardScenario) => {
    const result = await createTravelPath({
      input: {
        campaignId: scenario.travelPath.two.campaignId,
        fromNodeId: scenario.travelPath.two.fromNodeId,
        toNodeId: scenario.travelPath.two.toNodeId,
      },
    })

    expect(result.campaignId).toEqual(scenario.travelPath.two.campaignId)
    expect(result.fromNodeId).toEqual(scenario.travelPath.two.fromNodeId)
    expect(result.toNodeId).toEqual(scenario.travelPath.two.toNodeId)
  })

  scenario('updates a travelPath', async (scenario: StandardScenario) => {
    const original = (await travelPath({
      id: scenario.travelPath.one.id,
    })) as TravelPath
    const result = await updateTravelPath({
      id: original.id,
      input: { campaignId: scenario.travelPath.two.campaignId },
    })

    expect(result.campaignId).toEqual(scenario.travelPath.two.campaignId)
  })

  scenario('deletes a travelPath', async (scenario: StandardScenario) => {
    const original = (await deleteTravelPath({
      id: scenario.travelPath.one.id,
    })) as TravelPath
    const result = await travelPath({ id: original.id })

    expect(result).toEqual(null)
  })
})
