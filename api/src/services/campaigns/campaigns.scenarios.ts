import type { Prisma, Campaign } from '@prisma/client'

import type { ScenarioData } from '@redwoodjs/testing/api'

export const standard = defineScenario<Prisma.CampaignCreateArgs>({
  campaign: {
    one: {
      data: {
        campaignId: 'String6061504',
        title: 'String',
        description: 'String',
        canonicalJson: 'String',
        updatedAt: '2026-02-18T21:47:58.186Z',
        gameLibrary: {
          create: {
            key: 'String2130159',
            title: 'String',
            description: 'String',
            schemaKey: 'String',
            updatedAt: '2026-02-18T21:47:58.207Z',
          },
        },
      },
    },
    two: {
      data: {
        campaignId: 'String4770635',
        title: 'String',
        description: 'String',
        canonicalJson: 'String',
        updatedAt: '2026-02-18T21:47:58.207Z',
        gameLibrary: {
          create: {
            key: 'String5141433',
            title: 'String',
            description: 'String',
            schemaKey: 'String',
            updatedAt: '2026-02-18T21:47:58.228Z',
          },
        },
      },
    },
  },
})

export type StandardScenario = ScenarioData<Campaign, 'campaign'>
