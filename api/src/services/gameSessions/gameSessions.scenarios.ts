import type { Prisma, GameSession } from '@prisma/client'

import type { ScenarioData } from '@redwoodjs/testing/api'

export const standard = defineScenario<Prisma.GameSessionCreateArgs>({
  gameSession: {
    one: {
      data: {
        sessionId: 'String3760723',
        updatedAt: '2026-02-18T21:48:20.903Z',
        lobby: {
          create: {
            sessionCode: 'String1225812',
            updatedAt: '2026-02-18T21:48:20.923Z',
            campaign: {
              create: {
                campaignId: 'String1925575',
                title: 'String',
                description: 'String',
                canonicalJson: 'String',
                updatedAt: '2026-02-18T21:48:20.943Z',
                gameLibrary: {
                  create: {
                    key: 'String929586',
                    title: 'String',
                    description: 'String',
                    schemaKey: 'String',
                    updatedAt: '2026-02-18T21:48:20.965Z',
                  },
                },
              },
            },
          },
        },
        campaign: {
          create: {
            campaignId: 'String3161374',
            title: 'String',
            description: 'String',
            canonicalJson: 'String',
            updatedAt: '2026-02-18T21:48:20.984Z',
            gameLibrary: {
              create: {
                key: 'String1876618',
                title: 'String',
                description: 'String',
                schemaKey: 'String',
                updatedAt: '2026-02-18T21:48:21.005Z',
              },
            },
          },
        },
      },
    },
    two: {
      data: {
        sessionId: 'String8484111',
        updatedAt: '2026-02-18T21:48:21.005Z',
        lobby: {
          create: {
            sessionCode: 'String8178214',
            updatedAt: '2026-02-18T21:48:21.025Z',
            campaign: {
              create: {
                campaignId: 'String9745875',
                title: 'String',
                description: 'String',
                canonicalJson: 'String',
                updatedAt: '2026-02-18T21:48:21.047Z',
                gameLibrary: {
                  create: {
                    key: 'String1234259',
                    title: 'String',
                    description: 'String',
                    schemaKey: 'String',
                    updatedAt: '2026-02-18T21:48:21.068Z',
                  },
                },
              },
            },
          },
        },
        campaign: {
          create: {
            campaignId: 'String55283',
            title: 'String',
            description: 'String',
            canonicalJson: 'String',
            updatedAt: '2026-02-18T21:48:21.088Z',
            gameLibrary: {
              create: {
                key: 'String8973891',
                title: 'String',
                description: 'String',
                schemaKey: 'String',
                updatedAt: '2026-02-18T21:48:21.109Z',
              },
            },
          },
        },
      },
    },
  },
})

export type StandardScenario = ScenarioData<GameSession, 'gameSession'>
