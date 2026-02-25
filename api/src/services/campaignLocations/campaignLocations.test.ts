import type { CampaignLocation } from '@prisma/client'

import {
  campaignLocations,
  campaignLocation,
  createCampaignLocation,
  updateCampaignLocation,
  deleteCampaignLocation,
} from './campaignLocations'
import type { StandardScenario } from './campaignLocations.scenarios'

// Generated boilerplate tests do not account for all circumstances
// and can fail without adjustments, e.g. Float.
//           Please refer to the RedwoodJS Testing Docs:
//       https://redwoodjs.com/docs/testing#testing-services
// https://redwoodjs.com/docs/testing#jest-expect-type-considerations

describe('campaignLocations', () => {
  scenario(
    'returns all campaignLocations',
    async (scenario: StandardScenario) => {
      const result = await campaignLocations()

      expect(result.length).toEqual(
        Object.keys(scenario.campaignLocation).length
      )
    }
  )

  scenario(
    'returns a single campaignLocation',
    async (scenario: StandardScenario) => {
      const result = await campaignLocation({
        id: scenario.campaignLocation.one.id,
      })

      expect(result).toEqual(scenario.campaignLocation.one)
    }
  )

  scenario('creates a campaignLocation', async (scenario: StandardScenario) => {
    const result = await createCampaignLocation({
      input: {
        locationKey: 'String',
        campaignId: scenario.campaignLocation.two.campaignId,
        name: 'String',
        x: 4783999,
        y: 7051696,
      },
    })

    expect(result.locationKey).toEqual('String')
    expect(result.campaignId).toEqual(scenario.campaignLocation.two.campaignId)
    expect(result.name).toEqual('String')
    expect(typeof result.x).toEqual('number')
    expect(typeof result.y).toEqual('number')
  })

  scenario('updates a campaignLocation', async (scenario: StandardScenario) => {
    const original = (await campaignLocation({
      id: scenario.campaignLocation.one.id,
    })) as CampaignLocation
    const result = await updateCampaignLocation({
      id: original.id,
      input: { locationKey: 'String2' },
    })

    expect(result.locationKey).toEqual('String2')
  })

  scenario('deletes a campaignLocation', async (scenario: StandardScenario) => {
    const original = (await deleteCampaignLocation({
      id: scenario.campaignLocation.one.id,
    })) as CampaignLocation
    const result = await campaignLocation({ id: original.id })

    expect(result).toEqual(null)
  })
})
