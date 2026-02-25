import type { Lobby } from '@prisma/client'

import {
  lobbies,
  lobby,
  createLobby,
  updateLobby,
  deleteLobby,
} from './lobbies'
import type { StandardScenario } from './lobbies.scenarios'

// Generated boilerplate tests do not account for all circumstances
// and can fail without adjustments, e.g. Float.
//           Please refer to the RedwoodJS Testing Docs:
//       https://redwoodjs.com/docs/testing#testing-services
// https://redwoodjs.com/docs/testing#jest-expect-type-considerations

describe('lobbies', () => {
  scenario('returns all lobbies', async (scenario: StandardScenario) => {
    const result = await lobbies()

    expect(result.length).toEqual(Object.keys(scenario.lobby).length)
  })

  scenario('returns a single lobby', async (scenario: StandardScenario) => {
    const result = await lobby({ id: scenario.lobby.one.id })

    expect(result).toEqual(scenario.lobby.one)
  })

  scenario('creates a lobby', async (scenario: StandardScenario) => {
    const result = await createLobby({
      input: {
        sessionCode: 'String5005603',
        campaignId: scenario.lobby.two.campaignId,
        updatedAt: '2026-02-18T21:48:03.706Z',
      },
    })

    expect(result.sessionCode).toEqual('String5005603')
    expect(result.campaignId).toEqual(scenario.lobby.two.campaignId)
    expect(result.updatedAt).toEqual(new Date('2026-02-18T21:48:03.706Z'))
  })

  scenario('updates a lobby', async (scenario: StandardScenario) => {
    const original = (await lobby({ id: scenario.lobby.one.id })) as Lobby
    const result = await updateLobby({
      id: original.id,
      input: { sessionCode: 'String47097822' },
    })

    expect(result.sessionCode).toEqual('String47097822')
  })

  scenario('deletes a lobby', async (scenario: StandardScenario) => {
    const original = (await deleteLobby({ id: scenario.lobby.one.id })) as Lobby
    const result = await lobby({ id: original.id })

    expect(result).toEqual(null)
  })
})
