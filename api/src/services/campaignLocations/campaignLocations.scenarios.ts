import type { Prisma, CampaignLocation } from '@prisma/client'

import type { ScenarioData } from '@redwoodjs/testing/api'

export const standard = defineScenario<Prisma.CampaignLocationCreateArgs>({
  campaignLocation: {
    one: {
      data: {
        locationKey: 'String',
        name: 'String',
        x: 6468348,
        y: 6778410,
        campaign: {
          create: {
            campaignId: 'String8324600',
            title: 'String',
            description: 'String',
            canonicalJson: 'String',
            updatedAt: '2026-02-18T21:48:33.411Z',
            gameLibrary: {
              create: {
                key: 'String5710986',
                title: 'String',
                description: 'String',
                schemaKey: 'String',
                updatedAt: '2026-02-18T21:48:33.436Z',
              },
            },
          },
        },
      },
    },
    two: {
      data: {
        locationKey: 'String',
        name: 'String',
        x: 5578594,
        y: 9282767,
        campaign: {
          create: {
            campaignId: 'String1574532',
            title: 'String',
            description: 'String',
            canonicalJson: 'String',
            updatedAt: '2026-02-18T21:48:33.457Z',
            gameLibrary: {
              create: {
                key: 'String9872173',
                title: 'String',
                description: 'String',
                schemaKey: 'String',
                updatedAt: '2026-02-18T21:48:33.479Z',
              },
            },
          },
        },
      },
    },
  },
})

export type StandardScenario = ScenarioData<
  CampaignLocation,
  'campaignLocation'
>
