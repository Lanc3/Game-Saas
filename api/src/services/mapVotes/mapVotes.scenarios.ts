import type { Prisma, MapVote } from '@prisma/client'

import type { ScenarioData } from '@redwoodjs/testing/api'

export const standard = defineScenario<Prisma.MapVoteCreateArgs>({
  mapVote: {
    one: {
      data: {
        roundNumber: 9502282,
        voterId: 'String',
        locationKey: 'String',
        session: {
          create: {
            sessionId: 'String4175619',
            updatedAt: '2026-02-18T21:49:02.878Z',
            lobby: {
              create: {
                sessionCode: 'String2772462',
                updatedAt: '2026-02-18T21:49:02.899Z',
                campaign: {
                  create: {
                    campaignId: 'String8584844',
                    title: 'String',
                    description: 'String',
                    canonicalJson: 'String',
                    updatedAt: '2026-02-18T21:49:02.925Z',
                    gameLibrary: {
                      create: {
                        key: 'String4200000',
                        title: 'String',
                        description: 'String',
                        schemaKey: 'String',
                        updatedAt: '2026-02-18T21:49:02.945Z',
                      },
                    },
                  },
                },
              },
            },
            campaign: {
              create: {
                campaignId: 'String1063699',
                title: 'String',
                description: 'String',
                canonicalJson: 'String',
                updatedAt: '2026-02-18T21:49:02.965Z',
                gameLibrary: {
                  create: {
                    key: 'String8366321',
                    title: 'String',
                    description: 'String',
                    schemaKey: 'String',
                    updatedAt: '2026-02-18T21:49:02.985Z',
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
        roundNumber: 412546,
        voterId: 'String',
        locationKey: 'String',
        session: {
          create: {
            sessionId: 'String8776648',
            updatedAt: '2026-02-18T21:49:03.005Z',
            lobby: {
              create: {
                sessionCode: 'String3171137',
                updatedAt: '2026-02-18T21:49:03.025Z',
                campaign: {
                  create: {
                    campaignId: 'String7835102',
                    title: 'String',
                    description: 'String',
                    canonicalJson: 'String',
                    updatedAt: '2026-02-18T21:49:03.046Z',
                    gameLibrary: {
                      create: {
                        key: 'String4268699',
                        title: 'String',
                        description: 'String',
                        schemaKey: 'String',
                        updatedAt: '2026-02-18T21:49:03.066Z',
                      },
                    },
                  },
                },
              },
            },
            campaign: {
              create: {
                campaignId: 'String4381157',
                title: 'String',
                description: 'String',
                canonicalJson: 'String',
                updatedAt: '2026-02-18T21:49:03.087Z',
                gameLibrary: {
                  create: {
                    key: 'String771638',
                    title: 'String',
                    description: 'String',
                    schemaKey: 'String',
                    updatedAt: '2026-02-18T21:49:03.107Z',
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

export type StandardScenario = ScenarioData<MapVote, 'mapVote'>
