import type { Prisma, Lobby } from '@prisma/client'

import type { ScenarioData } from '@redwoodjs/testing/api'

export const standard = defineScenario<Prisma.LobbyCreateArgs>({
  lobby: {
    one: {
      data: {
        sessionCode: 'String8352992',
        updatedAt: '2026-02-18T21:48:03.937Z',
        campaign: {
          create: {
            campaignId: 'String9264251',
            title: 'String',
            description: 'String',
            canonicalJson: 'String',
            updatedAt: '2026-02-18T21:48:03.959Z',
            gameLibrary: {
              create: {
                key: 'String7397149',
                title: 'String',
                description: 'String',
                schemaKey: 'String',
                updatedAt: '2026-02-18T21:48:03.979Z',
              },
            },
          },
        },
      },
    },
    two: {
      data: {
        sessionCode: 'String977997',
        updatedAt: '2026-02-18T21:48:03.979Z',
        campaign: {
          create: {
            campaignId: 'String239319',
            title: 'String',
            description: 'String',
            canonicalJson: 'String',
            updatedAt: '2026-02-18T21:48:04.001Z',
            gameLibrary: {
              create: {
                key: 'String3884490',
                title: 'String',
                description: 'String',
                schemaKey: 'String',
                updatedAt: '2026-02-18T21:48:04.025Z',
              },
            },
          },
        },
      },
    },
  },
})

export type StandardScenario = ScenarioData<Lobby, 'lobby'>
