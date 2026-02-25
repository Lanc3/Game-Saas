import type { Character } from '@prisma/client'

import {
  characters,
  character,
  createCharacter,
  updateCharacter,
  deleteCharacter,
} from './characters'
import type { StandardScenario } from './characters.scenarios'

// Generated boilerplate tests do not account for all circumstances
// and can fail without adjustments, e.g. Float.
//           Please refer to the RedwoodJS Testing Docs:
//       https://redwoodjs.com/docs/testing#testing-services
// https://redwoodjs.com/docs/testing#jest-expect-type-considerations

describe('characters', () => {
  scenario('returns all characters', async (scenario: StandardScenario) => {
    const result = await characters()

    expect(result.length).toEqual(Object.keys(scenario.character).length)
  })

  scenario('returns a single character', async (scenario: StandardScenario) => {
    const result = await character({ id: scenario.character.one.id })

    expect(result).toEqual(scenario.character.one)
  })

  scenario('creates a character', async () => {
    const result = await createCharacter({
      input: {
        name: 'String',
        race: 'String',
        class: 'String',
        abilityScores: 'String',
        hpMax: 5668172,
        hpCurrent: 5320456,
        ac: 2664184,
        proficiencies: 'String',
        savingThrows: 'String',
        equipment: 'String',
        features: 'String',
        derivedStats: 'String',
        updatedAt: '2026-02-18T21:48:09.423Z',
      },
    })

    expect(result.name).toEqual('String')
    expect(result.race).toEqual('String')
    expect(result.class).toEqual('String')
    expect(result.abilityScores).toEqual('String')
    expect(result.hpMax).toEqual(5668172)
    expect(result.hpCurrent).toEqual(5320456)
    expect(result.ac).toEqual(2664184)
    expect(result.proficiencies).toEqual('String')
    expect(result.savingThrows).toEqual('String')
    expect(result.equipment).toEqual('String')
    expect(result.features).toEqual('String')
    expect(result.derivedStats).toEqual('String')
    expect(result.updatedAt).toEqual(new Date('2026-02-18T21:48:09.423Z'))
  })

  scenario('updates a character', async (scenario: StandardScenario) => {
    const original = (await character({
      id: scenario.character.one.id,
    })) as Character
    const result = await updateCharacter({
      id: original.id,
      input: { name: 'String2' },
    })

    expect(result.name).toEqual('String2')
  })

  scenario('deletes a character', async (scenario: StandardScenario) => {
    const original = (await deleteCharacter({
      id: scenario.character.one.id,
    })) as Character
    const result = await character({ id: original.id })

    expect(result).toEqual(null)
  })
})
