import type { Prisma, EnemyTemplate } from '@prisma/client'

import type { ScenarioData } from '@redwoodjs/testing/api'

export const standard = defineScenario<Prisma.EnemyTemplateCreateArgs>({
  enemyTemplate: {
    one: {
      data: {
        templateKey: 'String8007484',
        name: 'String',
        statBlockRef: 'String',
        challengeRating: 'String',
        role: 'String',
        aiProfile: 'String',
        defaultSpawn: 'String',
        updatedAt: '2026-02-18T21:48:15.016Z',
      },
    },
    two: {
      data: {
        templateKey: 'String9264569',
        name: 'String',
        statBlockRef: 'String',
        challengeRating: 'String',
        role: 'String',
        aiProfile: 'String',
        defaultSpawn: 'String',
        updatedAt: '2026-02-18T21:48:15.016Z',
      },
    },
  },
})

export type StandardScenario = ScenarioData<EnemyTemplate, 'enemyTemplate'>
