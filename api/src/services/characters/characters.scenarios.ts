import type { Prisma, Character } from '@prisma/client'

import type { ScenarioData } from '@redwoodjs/testing/api'

export const standard = defineScenario<Prisma.CharacterCreateArgs>({
  character: {
    one: {
      data: {
        name: 'String',
        race: 'String',
        class: 'String',
        abilityScores: 'String',
        hpMax: 3220460,
        hpCurrent: 6411335,
        ac: 4228511,
        proficiencies: 'String',
        savingThrows: 'String',
        equipment: 'String',
        features: 'String',
        derivedStats: 'String',
        updatedAt: '2026-02-18T21:48:09.544Z',
      },
    },
    two: {
      data: {
        name: 'String',
        race: 'String',
        class: 'String',
        abilityScores: 'String',
        hpMax: 2684472,
        hpCurrent: 8225427,
        ac: 8547135,
        proficiencies: 'String',
        savingThrows: 'String',
        equipment: 'String',
        features: 'String',
        derivedStats: 'String',
        updatedAt: '2026-02-18T21:48:09.544Z',
      },
    },
  },
})

export type StandardScenario = ScenarioData<Character, 'character'>
