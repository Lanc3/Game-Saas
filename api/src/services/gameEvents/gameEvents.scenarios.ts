import type { Prisma, GameEvent } from '@prisma/client'

import type { ScenarioData } from '@redwoodjs/testing/api'

export const standard = defineScenario<Prisma.GameEventCreateArgs>({
  gameEvent: {
    one: {
      data: {
        sessionId: 'String',
        seq: 3590639,
        type: 'String',
        payload: 'String',
        signature: 'String',
        updatedAt: '2026-02-18T21:49:08.832Z',
        session: {
          create: {
            sessionId: 'String7281663',
            updatedAt: '2026-02-18T21:49:08.852Z',
            lobby: {
              create: {
                sessionCode: 'String6417481',
                updatedAt: '2026-02-18T21:49:08.875Z',
                campaign: {
                  create: {
                    campaignId: 'String9370828',
                    title: 'String',
                    description: 'String',
                    canonicalJson: 'String',
                    updatedAt: '2026-02-18T21:49:08.896Z',
                    gameLibrary: {
                      create: {
                        key: 'String5474430',
                        title: 'String',
                        description: 'String',
                        schemaKey: 'String',
                        updatedAt: '2026-02-18T21:49:08.918Z',
                      },
                    },
                  },
                },
              },
            },
            campaign: {
              create: {
                campaignId: 'String2847895',
                title: 'String',
                description: 'String',
                canonicalJson: 'String',
                updatedAt: '2026-02-18T21:49:08.938Z',
                gameLibrary: {
                  create: {
                    key: 'String7857670',
                    title: 'String',
                    description: 'String',
                    schemaKey: 'String',
                    updatedAt: '2026-02-18T21:49:08.958Z',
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
        sessionId: 'String',
        seq: 627680,
        type: 'String',
        payload: 'String',
        signature: 'String',
        updatedAt: '2026-02-18T21:49:08.958Z',
        session: {
          create: {
            sessionId: 'String7788661',
            updatedAt: '2026-02-18T21:49:08.979Z',
            lobby: {
              create: {
                sessionCode: 'String9151513',
                updatedAt: '2026-02-18T21:49:09.000Z',
                campaign: {
                  create: {
                    campaignId: 'String2436124',
                    title: 'String',
                    description: 'String',
                    canonicalJson: 'String',
                    updatedAt: '2026-02-18T21:49:09.021Z',
                    gameLibrary: {
                      create: {
                        key: 'String2072045',
                        title: 'String',
                        description: 'String',
                        schemaKey: 'String',
                        updatedAt: '2026-02-18T21:49:09.041Z',
                      },
                    },
                  },
                },
              },
            },
            campaign: {
              create: {
                campaignId: 'String6770580',
                title: 'String',
                description: 'String',
                canonicalJson: 'String',
                updatedAt: '2026-02-18T21:49:09.062Z',
                gameLibrary: {
                  create: {
                    key: 'String8190198',
                    title: 'String',
                    description: 'String',
                    schemaKey: 'String',
                    updatedAt: '2026-02-18T21:49:09.082Z',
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

export type StandardScenario = ScenarioData<GameEvent, 'gameEvent'>
