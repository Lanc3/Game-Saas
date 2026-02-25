import type { DungeonEntity } from '@prisma/client'

import {
  dungeonEntities,
  dungeonEntity,
  createDungeonEntity,
  updateDungeonEntity,
  deleteDungeonEntity,
} from './dungeonEntities'
import type { StandardScenario } from './dungeonEntities.scenarios'

// Generated boilerplate tests do not account for all circumstances
// and can fail without adjustments, e.g. Float.
//           Please refer to the RedwoodJS Testing Docs:
//       https://redwoodjs.com/docs/testing#testing-services
// https://redwoodjs.com/docs/testing#jest-expect-type-considerations

describe('dungeonEntities', () => {
  scenario(
    'returns all dungeonEntities',
    async (scenario: StandardScenario) => {
      const result = await dungeonEntities()

      expect(result.length).toEqual(Object.keys(scenario.dungeonEntity).length)
    }
  )

  scenario(
    'returns a single dungeonEntity',
    async (scenario: StandardScenario) => {
      const result = await dungeonEntity({ id: scenario.dungeonEntity.one.id })

      expect(result).toEqual(scenario.dungeonEntity.one)
    }
  )

  scenario('creates a dungeonEntity', async (scenario: StandardScenario) => {
    const result = await createDungeonEntity({
      input: {
        dungeonLayoutId: scenario.dungeonEntity.two.dungeonLayoutId,
        entityId: 'String',
        type: 'String',
        x: 397697,
        y: 46958,
        data: 'String',
        updatedAt: '2026-02-18T21:48:50.822Z',
      },
    })

    expect(result.dungeonLayoutId).toEqual(
      scenario.dungeonEntity.two.dungeonLayoutId
    )
    expect(result.entityId).toEqual('String')
    expect(result.type).toEqual('String')
    expect(typeof result.x).toEqual('number')
    expect(typeof result.y).toEqual('number')
    expect(result.data).toEqual('String')
    expect(result.updatedAt).toBeTruthy()
  })

  scenario('updates a dungeonEntity', async (scenario: StandardScenario) => {
    const original = (await dungeonEntity({
      id: scenario.dungeonEntity.one.id,
    })) as DungeonEntity
    const result = await updateDungeonEntity({
      id: original.id,
      input: { entityId: 'String2' },
    })

    expect(result.entityId).toEqual('String2')
  })

  scenario('deletes a dungeonEntity', async (scenario: StandardScenario) => {
    const original = (await deleteDungeonEntity({
      id: scenario.dungeonEntity.one.id,
    })) as DungeonEntity
    const result = await dungeonEntity({ id: original.id })

    expect(result).toEqual(null)
  })
})
