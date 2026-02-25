import type { Campaign } from '@prisma/client'

import {
  campaigns,
  campaign,
  createCampaign,
  updateCampaign,
  deleteCampaign,
} from './campaigns'
import type { StandardScenario } from './campaigns.scenarios'

// Generated boilerplate tests do not account for all circumstances
// and can fail without adjustments, e.g. Float.
//           Please refer to the RedwoodJS Testing Docs:
//       https://redwoodjs.com/docs/testing#testing-services
// https://redwoodjs.com/docs/testing#jest-expect-type-considerations

describe('campaigns', () => {
  scenario('returns all campaigns', async (scenario: StandardScenario) => {
    const result = await campaigns()

    expect(result.length).toEqual(Object.keys(scenario.campaign).length)
  })

  scenario('returns a single campaign', async (scenario: StandardScenario) => {
    const result = await campaign({ id: scenario.campaign.one.id })

    expect(result).toEqual(scenario.campaign.one)
  })

  scenario('creates a campaign', async (scenario: StandardScenario) => {
    const result = await createCampaign({
      input: {
        campaignId: 'String3566942',
        title: 'String',
        description: 'String',
        gameLibraryId: scenario.campaign.two.gameLibraryId,
        canonicalJson: 'String',
        updatedAt: '2026-02-18T21:47:58.028Z',
      },
    })

    expect(result.campaignId).toEqual('String3566942')
    expect(result.title).toEqual('String')
    expect(result.description).toEqual('String')
    expect(result.gameLibraryId).toEqual(scenario.campaign.two.gameLibraryId)
    expect(result.canonicalJson).toEqual('String')
    expect(result.updatedAt).toEqual(new Date('2026-02-18T21:47:58.028Z'))
  })

  scenario('updates a campaign', async (scenario: StandardScenario) => {
    const original = (await campaign({
      id: scenario.campaign.one.id,
    })) as Campaign
    const result = await updateCampaign({
      id: original.id,
      input: { campaignId: 'String76491252' },
    })

    expect(result.campaignId).toEqual('String76491252')
  })

  scenario('deletes a campaign', async (scenario: StandardScenario) => {
    const original = (await deleteCampaign({
      id: scenario.campaign.one.id,
    })) as Campaign
    const result = await campaign({ id: original.id })

    expect(result).toEqual(null)
  })
})
