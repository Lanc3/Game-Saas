import type { GameEvent } from '@prisma/client'

import {
  gameEvents,
  gameEvent,
  createGameEvent,
  updateGameEvent,
  deleteGameEvent,
} from './gameEvents'
import type { StandardScenario } from './gameEvents.scenarios'

// Generated boilerplate tests do not account for all circumstances
// and can fail without adjustments, e.g. Float.
//           Please refer to the RedwoodJS Testing Docs:
//       https://redwoodjs.com/docs/testing#testing-services
// https://redwoodjs.com/docs/testing#jest-expect-type-considerations

describe('gameEvents', () => {
  scenario('returns all gameEvents', async (scenario: StandardScenario) => {
    const result = await gameEvents()

    expect(result.length).toEqual(Object.keys(scenario.gameEvent).length)
  })

  scenario('returns a single gameEvent', async (scenario: StandardScenario) => {
    const result = await gameEvent({ id: scenario.gameEvent.one.id })

    expect(result).toEqual(scenario.gameEvent.one)
  })

  scenario('creates a gameEvent', async (scenario: StandardScenario) => {
    const result = await createGameEvent({
      input: {
        sessionId: 'String',
        seq: 4258227,
        type: 'String',
        payload: 'String',
        signature: 'String',
        updatedAt: '2026-02-18T21:49:08.392Z',
        gameSessionId: scenario.gameEvent.two.gameSessionId,
      },
    })

    expect(result.sessionId).toEqual('String')
    expect(result.seq).toEqual(4258227)
    expect(result.type).toEqual('String')
    expect(result.payload).toEqual('String')
    expect(result.signature).toEqual('String')
    expect(result.updatedAt).toEqual(new Date('2026-02-18T21:49:08.392Z'))
    expect(result.gameSessionId).toEqual(scenario.gameEvent.two.gameSessionId)
  })

  scenario('updates a gameEvent', async (scenario: StandardScenario) => {
    const original = (await gameEvent({
      id: scenario.gameEvent.one.id,
    })) as GameEvent
    const result = await updateGameEvent({
      id: original.id,
      input: { sessionId: 'String2' },
    })

    expect(result.sessionId).toEqual('String2')
  })

  scenario('deletes a gameEvent', async (scenario: StandardScenario) => {
    const original = (await deleteGameEvent({
      id: scenario.gameEvent.one.id,
    })) as GameEvent
    const result = await gameEvent({ id: original.id })

    expect(result).toEqual(null)
  })
})
