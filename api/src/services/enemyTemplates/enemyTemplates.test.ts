import type { EnemyTemplate } from '@prisma/client'

import {
  enemyTemplates,
  enemyTemplate,
  createEnemyTemplate,
  updateEnemyTemplate,
  deleteEnemyTemplate,
} from './enemyTemplates'
import type { StandardScenario } from './enemyTemplates.scenarios'

// Generated boilerplate tests do not account for all circumstances
// and can fail without adjustments, e.g. Float.
//           Please refer to the RedwoodJS Testing Docs:
//       https://redwoodjs.com/docs/testing#testing-services
// https://redwoodjs.com/docs/testing#jest-expect-type-considerations

describe('enemyTemplates', () => {
  scenario('returns all enemyTemplates', async (scenario: StandardScenario) => {
    const result = await enemyTemplates()

    expect(result.length).toEqual(Object.keys(scenario.enemyTemplate).length)
  })

  scenario(
    'returns a single enemyTemplate',
    async (scenario: StandardScenario) => {
      const result = await enemyTemplate({ id: scenario.enemyTemplate.one.id })

      expect(result).toEqual(scenario.enemyTemplate.one)
    }
  )

  scenario('creates a enemyTemplate', async () => {
    const result = await createEnemyTemplate({
      input: {
        templateKey: 'String7137343',
        name: 'String',
        statBlockRef: 'String',
        challengeRating: 'String',
        role: 'String',
        aiProfile: 'String',
        defaultSpawn: 'String',
        updatedAt: '2026-02-18T21:48:14.890Z',
      },
    })

    expect(result.templateKey).toEqual('String7137343')
    expect(result.name).toEqual('String')
    expect(result.statBlockRef).toEqual('String')
    expect(result.challengeRating).toEqual('String')
    expect(result.role).toEqual('String')
    expect(result.aiProfile).toEqual('String')
    expect(result.defaultSpawn).toEqual('String')
    expect(result.updatedAt).toEqual(new Date('2026-02-18T21:48:14.890Z'))
  })

  scenario('updates a enemyTemplate', async (scenario: StandardScenario) => {
    const original = (await enemyTemplate({
      id: scenario.enemyTemplate.one.id,
    })) as EnemyTemplate
    const result = await updateEnemyTemplate({
      id: original.id,
      input: { templateKey: 'String76727132' },
    })

    expect(result.templateKey).toEqual('String76727132')
  })

  scenario('deletes a enemyTemplate', async (scenario: StandardScenario) => {
    const original = (await deleteEnemyTemplate({
      id: scenario.enemyTemplate.one.id,
    })) as EnemyTemplate
    const result = await enemyTemplate({ id: original.id })

    expect(result).toEqual(null)
  })
})
