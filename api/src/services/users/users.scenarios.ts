import type { Prisma, User } from '@prisma/client'

import type { ScenarioData } from '@redwoodjs/testing/api'

export const standard = defineScenario<Prisma.UserCreateArgs>({
  user: {
    one: {
      data: { email: 'String5278999', updatedAt: '2026-02-18T21:49:21.180Z' },
    },
    two: {
      data: { email: 'String166677', updatedAt: '2026-02-18T21:49:21.180Z' },
    },
  },
})

export type StandardScenario = ScenarioData<User, 'user'>
