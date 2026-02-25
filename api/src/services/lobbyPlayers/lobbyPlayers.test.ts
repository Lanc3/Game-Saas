import type { LobbyPlayer } from '@prisma/client'

import {
  lobbyPlayers,
  lobbyPlayer,
  createLobbyPlayer,
  updateLobbyPlayer,
  deleteLobbyPlayer,
} from './lobbyPlayers'
import type { StandardScenario } from './lobbyPlayers.scenarios'

// Generated boilerplate tests do not account for all circumstances
// and can fail without adjustments, e.g. Float.
//           Please refer to the RedwoodJS Testing Docs:
//       https://redwoodjs.com/docs/testing#testing-services
// https://redwoodjs.com/docs/testing#jest-expect-type-considerations

describe('lobbyPlayers', () => {
  scenario('returns all lobbyPlayers', async (scenario: StandardScenario) => {
    const result = await lobbyPlayers()

    expect(result.length).toEqual(Object.keys(scenario.lobbyPlayer).length)
  })

  scenario(
    'returns a single lobbyPlayer',
    async (scenario: StandardScenario) => {
      const result = await lobbyPlayer({ id: scenario.lobbyPlayer.one.id })

      expect(result).toEqual(scenario.lobbyPlayer.one)
    }
  )

  scenario('creates a lobbyPlayer', async (scenario: StandardScenario) => {
    const result = await createLobbyPlayer({
      input: {
        lobbyId: scenario.lobbyPlayer.two.lobbyId,
        playerName: 'String',
      },
    })

    expect(result.lobbyId).toEqual(scenario.lobbyPlayer.two.lobbyId)
    expect(result.playerName).toEqual('String')
    expect(result.updatedAt).toBeTruthy()
  })

  scenario('updates a lobbyPlayer', async (scenario: StandardScenario) => {
    const original = (await lobbyPlayer({
      id: scenario.lobbyPlayer.one.id,
    })) as LobbyPlayer
    const result = await updateLobbyPlayer({
      id: original.id,
      input: { playerName: 'String2' },
    })

    expect(result.playerName).toEqual('String2')
  })

  scenario('deletes a lobbyPlayer', async (scenario: StandardScenario) => {
    const original = (await deleteLobbyPlayer({
      id: scenario.lobbyPlayer.one.id,
    })) as LobbyPlayer
    const result = await lobbyPlayer({ id: original.id })

    expect(result).toEqual(null)
  })
})
