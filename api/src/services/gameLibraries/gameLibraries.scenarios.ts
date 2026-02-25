import type { Prisma, GameLibrary } from '@prisma/client'

import type { ScenarioData } from '@redwoodjs/testing/api'

export const standard = defineScenario<Prisma.GameLibraryCreateArgs>({
  gameLibrary: {
    one: {
      data: {
        key: 'String5530183',
        title: 'String',
        description: 'String',
        schemaKey: 'String',
        updatedAt: '2026-02-18T21:47:52.468Z',
      },
    },
    two: {
      data: {
        key: 'String4988295',
        title: 'String',
        description: 'String',
        schemaKey: 'String',
        updatedAt: '2026-02-18T21:47:52.468Z',
      },
    },
  },
})

export type StandardScenario = ScenarioData<GameLibrary, 'gameLibrary'>
