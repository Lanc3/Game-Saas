import type { Prisma, DungeonEntity } from '@prisma/client'

import type { ScenarioData } from '@redwoodjs/testing/api'

export const standard = defineScenario<Prisma.DungeonEntityCreateArgs>({
  dungeonEntity: {
    one: {
      data: {
        entityId: 'String',
        type: 'String',
        x: 6824939,
        y: 6092183,
        data: 'String',
        updatedAt: '2026-02-18T21:48:51.114Z',
        dungeonLayout: {
          create: {
            key: 'String',
            name: 'String',
            width: 4606032,
            height: 7066112,
            gridJson: 'String',
            updatedAt: '2026-02-18T21:48:51.136Z',
            campaign: {
              create: {
                campaignId: 'String1255791',
                title: 'String',
                description: 'String',
                canonicalJson: 'String',
                updatedAt: '2026-02-18T21:48:51.160Z',
                gameLibrary: {
                  create: {
                    key: 'String4725651',
                    title: 'String',
                    description: 'String',
                    schemaKey: 'String',
                    updatedAt: '2026-02-18T21:48:51.179Z',
                  },
                },
              },
            },
          },
        },
      },
    },
    two: {
      data: {
        entityId: 'String',
        type: 'String',
        x: 5112444,
        y: 21540,
        data: 'String',
        updatedAt: '2026-02-18T21:48:51.179Z',
        dungeonLayout: {
          create: {
            key: 'String',
            name: 'String',
            width: 2898575,
            height: 2851003,
            gridJson: 'String',
            updatedAt: '2026-02-18T21:48:51.199Z',
            campaign: {
              create: {
                campaignId: 'String6868104',
                title: 'String',
                description: 'String',
                canonicalJson: 'String',
                updatedAt: '2026-02-18T21:48:51.221Z',
                gameLibrary: {
                  create: {
                    key: 'String4168897',
                    title: 'String',
                    description: 'String',
                    schemaKey: 'String',
                    updatedAt: '2026-02-18T21:48:51.241Z',
                  },
                },
              },
            },
          },
        },
      },
    },
  },
})

export type StandardScenario = ScenarioData<DungeonEntity, 'dungeonEntity'>
