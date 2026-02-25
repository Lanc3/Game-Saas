import type { GameLibrary } from '@prisma/client'

import {
  gameLibraries,
  gameLibrary,
  createGameLibrary,
  updateGameLibrary,
  deleteGameLibrary,
} from './gameLibraries'
import type { StandardScenario } from './gameLibraries.scenarios'

// Generated boilerplate tests do not account for all circumstances
// and can fail without adjustments, e.g. Float.
//           Please refer to the RedwoodJS Testing Docs:
//       https://redwoodjs.com/docs/testing#testing-services
// https://redwoodjs.com/docs/testing#jest-expect-type-considerations

describe('gameLibraries', () => {
  scenario('returns all gameLibraries', async (scenario: StandardScenario) => {
    const result = await gameLibraries()

    expect(result.length).toEqual(Object.keys(scenario.gameLibrary).length)
  })

  scenario(
    'returns a single gameLibrary',
    async (scenario: StandardScenario) => {
      const result = await gameLibrary({ id: scenario.gameLibrary.one.id })

      expect(result).toEqual(scenario.gameLibrary.one)
    }
  )

  scenario('creates a gameLibrary', async () => {
    const result = await createGameLibrary({
      input: {
        key: 'String4427365',
        title: 'String',
        description: 'String',
        schemaKey: 'String',
        updatedAt: '2026-02-18T21:47:52.342Z',
      },
    })

    expect(result.key).toEqual('String4427365')
    expect(result.title).toEqual('String')
    expect(result.description).toEqual('String')
    expect(result.schemaKey).toEqual('String')
    expect(result.updatedAt).toEqual(new Date('2026-02-18T21:47:52.342Z'))
  })

  scenario('updates a gameLibrary', async (scenario: StandardScenario) => {
    const original = (await gameLibrary({
      id: scenario.gameLibrary.one.id,
    })) as GameLibrary
    const result = await updateGameLibrary({
      id: original.id,
      input: { key: 'String75407732' },
    })

    expect(result.key).toEqual('String75407732')
  })

  scenario('deletes a gameLibrary', async (scenario: StandardScenario) => {
    const original = (await deleteGameLibrary({
      id: scenario.gameLibrary.one.id,
    })) as GameLibrary
    const result = await gameLibrary({ id: original.id })

    expect(result).toEqual(null)
  })
})
