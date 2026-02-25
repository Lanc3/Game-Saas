import type { Prisma, DungeonLayout } from '@prisma/client'

import type { ScenarioData } from '@redwoodjs/testing/api'

export const standard = defineScenario<Prisma.DungeonLayoutCreateArgs>({
  dungeonLayout: {
    one: {
      data: {
        key: 'String',
        name: 'String',
        width: 9306593,
        height: 8486819,
        gridJson: 'String',
        updatedAt: '2026-02-18T21:48:45.345Z',
        campaign: {
          create: {
            campaignId: 'String5992147',
            title: 'String',
            description: 'String',
            canonicalJson: 'String',
            updatedAt: '2026-02-18T21:48:45.365Z',
            gameLibrary: {
              create: {
                key: 'String6177191',
                title: 'String',
                description: 'String',
                schemaKey: 'String',
                updatedAt: '2026-02-18T21:48:45.391Z',
              },
            },
          },
        },
      },
    },
    two: {
      data: {
        key: 'String',
        name: 'String',
        width: 9138294,
        height: 6895476,
        gridJson: 'String',
        updatedAt: '2026-02-18T21:48:45.391Z',
        campaign: {
          create: {
            campaignId: 'String5286695',
            title: 'String',
            description: 'String',
            canonicalJson: 'String',
            updatedAt: '2026-02-18T21:48:45.411Z',
            gameLibrary: {
              create: {
                key: 'String7429693',
                title: 'String',
                description: 'String',
                schemaKey: 'String',
                updatedAt: '2026-02-18T21:48:45.433Z',
              },
            },
          },
        },
      },
    },
  },
})

export type StandardScenario = ScenarioData<DungeonLayout, 'dungeonLayout'>
