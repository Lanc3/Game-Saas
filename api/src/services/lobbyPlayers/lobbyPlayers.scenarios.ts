import type { Prisma, LobbyPlayer } from '@prisma/client'

import type { ScenarioData } from '@redwoodjs/testing/api'

export const standard = defineScenario<Prisma.LobbyPlayerCreateArgs>({
  lobbyPlayer: {
    one: {
      data: {
        playerName: 'String',
        updatedAt: '2026-02-18T21:48:56.960Z',
        lobby: {
          create: {
            sessionCode: 'String7671570',
            updatedAt: '2026-02-18T21:48:56.981Z',
            campaign: {
              create: {
                campaignId: 'String291974',
                title: 'String',
                description: 'String',
                canonicalJson: 'String',
                updatedAt: '2026-02-18T21:48:57.001Z',
                gameLibrary: {
                  create: {
                    key: 'String1131685',
                    title: 'String',
                    description: 'String',
                    schemaKey: 'String',
                    updatedAt: '2026-02-18T21:48:57.022Z',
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
        playerName: 'String',
        updatedAt: '2026-02-18T21:48:57.022Z',
        lobby: {
          create: {
            sessionCode: 'String1588485',
            updatedAt: '2026-02-18T21:48:57.059Z',
            campaign: {
              create: {
                campaignId: 'String1843753',
                title: 'String',
                description: 'String',
                canonicalJson: 'String',
                updatedAt: '2026-02-18T21:48:57.082Z',
                gameLibrary: {
                  create: {
                    key: 'String4596970',
                    title: 'String',
                    description: 'String',
                    schemaKey: 'String',
                    updatedAt: '2026-02-18T21:48:57.104Z',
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

export type StandardScenario = ScenarioData<LobbyPlayer, 'lobbyPlayer'>
