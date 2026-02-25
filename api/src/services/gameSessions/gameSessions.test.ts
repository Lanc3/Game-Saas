import type { GameSession } from '@prisma/client'

import {
  gameSessions,
  gameSession,
  createGameSession,
  updateGameSession,
  deleteGameSession,
} from './gameSessions'
import type { StandardScenario } from './gameSessions.scenarios'

// Generated boilerplate tests do not account for all circumstances
// and can fail without adjustments, e.g. Float.
//           Please refer to the RedwoodJS Testing Docs:
//       https://redwoodjs.com/docs/testing#testing-services
// https://redwoodjs.com/docs/testing#jest-expect-type-considerations

describe('gameSessions', () => {
  scenario('returns all gameSessions', async (scenario: StandardScenario) => {
    const result = await gameSessions()

    expect(result.length).toEqual(Object.keys(scenario.gameSession).length)
  })

  scenario(
    'returns a single gameSession',
    async (scenario: StandardScenario) => {
      const result = await gameSession({ id: scenario.gameSession.one.id })

      expect(result).toEqual(scenario.gameSession.one)
    }
  )

  scenario('creates a gameSession', async (scenario: StandardScenario) => {
    const result = await createGameSession({
      input: {
        sessionId: 'String9365933',
        lobbyId: scenario.gameSession.two.lobbyId,
        campaignId: scenario.gameSession.two.campaignId,
        updatedAt: '2026-02-18T21:48:20.544Z',
      },
    })

    expect(result.sessionId).toEqual('String9365933')
    expect(result.lobbyId).toEqual(scenario.gameSession.two.lobbyId)
    expect(result.campaignId).toEqual(scenario.gameSession.two.campaignId)
    expect(result.updatedAt).toEqual(new Date('2026-02-18T21:48:20.544Z'))
  })

  scenario('updates a gameSession', async (scenario: StandardScenario) => {
    const original = (await gameSession({
      id: scenario.gameSession.one.id,
    })) as GameSession
    const result = await updateGameSession({
      id: original.id,
      input: { sessionId: 'String15403992' },
    })

    expect(result.sessionId).toEqual('String15403992')
  })

  scenario('deletes a gameSession', async (scenario: StandardScenario) => {
    const original = (await deleteGameSession({
      id: scenario.gameSession.one.id,
    })) as GameSession
    const result = await gameSession({ id: original.id })

    expect(result).toEqual(null)
  })
})
