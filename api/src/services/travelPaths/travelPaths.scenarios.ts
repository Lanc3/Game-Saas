import type { Prisma, TravelPath } from '@prisma/client'

import type { ScenarioData } from '@redwoodjs/testing/api'

export const standard = defineScenario<Prisma.TravelPathCreateArgs>({
  travelPath: {
    one: {
      data: {
        campaign: {
          create: {
            campaignId: 'String1194519',
            title: 'String',
            description: 'String',
            canonicalJson: 'String',
            updatedAt: '2026-02-18T21:48:39.379Z',
            gameLibrary: {
              create: {
                key: 'String8661767',
                title: 'String',
                description: 'String',
                schemaKey: 'String',
                updatedAt: '2026-02-18T21:48:39.399Z',
              },
            },
          },
        },
        fromNode: {
          create: {
            locationKey: 'String',
            name: 'String',
            x: 6593824,
            y: 3872589,
            campaign: {
              create: {
                campaignId: 'String7935870',
                title: 'String',
                description: 'String',
                canonicalJson: 'String',
                updatedAt: '2026-02-18T21:48:39.440Z',
                gameLibrary: {
                  create: {
                    key: 'String7420565',
                    title: 'String',
                    description: 'String',
                    schemaKey: 'String',
                    updatedAt: '2026-02-18T21:48:39.460Z',
                  },
                },
              },
            },
          },
        },
        toNode: {
          create: {
            locationKey: 'String',
            name: 'String',
            x: 6351579,
            y: 432865,
            campaign: {
              create: {
                campaignId: 'String3102370',
                title: 'String',
                description: 'String',
                canonicalJson: 'String',
                updatedAt: '2026-02-18T21:48:39.501Z',
                gameLibrary: {
                  create: {
                    key: 'String8548714',
                    title: 'String',
                    description: 'String',
                    schemaKey: 'String',
                    updatedAt: '2026-02-18T21:48:39.521Z',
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
        campaign: {
          create: {
            campaignId: 'String9679682',
            title: 'String',
            description: 'String',
            canonicalJson: 'String',
            updatedAt: '2026-02-18T21:48:39.541Z',
            gameLibrary: {
              create: {
                key: 'String8152428',
                title: 'String',
                description: 'String',
                schemaKey: 'String',
                updatedAt: '2026-02-18T21:48:39.562Z',
              },
            },
          },
        },
        fromNode: {
          create: {
            locationKey: 'String',
            name: 'String',
            x: 1284815,
            y: 6080907,
            campaign: {
              create: {
                campaignId: 'String7924195',
                title: 'String',
                description: 'String',
                canonicalJson: 'String',
                updatedAt: '2026-02-18T21:48:39.603Z',
                gameLibrary: {
                  create: {
                    key: 'String8591589',
                    title: 'String',
                    description: 'String',
                    schemaKey: 'String',
                    updatedAt: '2026-02-18T21:48:39.623Z',
                  },
                },
              },
            },
          },
        },
        toNode: {
          create: {
            locationKey: 'String',
            name: 'String',
            x: 9496319,
            y: 7853829,
            campaign: {
              create: {
                campaignId: 'String9417553',
                title: 'String',
                description: 'String',
                canonicalJson: 'String',
                updatedAt: '2026-02-18T21:48:39.663Z',
                gameLibrary: {
                  create: {
                    key: 'String543498',
                    title: 'String',
                    description: 'String',
                    schemaKey: 'String',
                    updatedAt: '2026-02-18T21:48:39.684Z',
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

export type StandardScenario = ScenarioData<TravelPath, 'travelPath'>
