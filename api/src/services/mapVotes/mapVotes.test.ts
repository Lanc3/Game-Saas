import type { MapVote } from '@prisma/client'

import {
  mapVotes,
  mapVote,
  createMapVote,
  updateMapVote,
  deleteMapVote,
} from './mapVotes'
import type { StandardScenario } from './mapVotes.scenarios'

// Generated boilerplate tests do not account for all circumstances
// and can fail without adjustments, e.g. Float.
//           Please refer to the RedwoodJS Testing Docs:
//       https://redwoodjs.com/docs/testing#testing-services
// https://redwoodjs.com/docs/testing#jest-expect-type-considerations

describe('mapVotes', () => {
  scenario('returns all mapVotes', async (scenario: StandardScenario) => {
    const result = await mapVotes()

    expect(result.length).toEqual(Object.keys(scenario.mapVote).length)
  })

  scenario('returns a single mapVote', async (scenario: StandardScenario) => {
    const result = await mapVote({ id: scenario.mapVote.one.id })

    expect(result).toEqual(scenario.mapVote.one)
  })

  scenario('creates a mapVote', async (scenario: StandardScenario) => {
    const result = await createMapVote({
      input: {
        gameSessionId: scenario.mapVote.two.gameSessionId,
        roundNumber: 7910967,
        voterId: 'String',
        locationKey: 'String',
      },
    })

    expect(result.gameSessionId).toEqual(scenario.mapVote.two.gameSessionId)
    expect(result.roundNumber).toEqual(7910967)
    expect(result.voterId).toEqual('String')
    expect(result.locationKey).toEqual('String')
  })

  scenario('updates a mapVote', async (scenario: StandardScenario) => {
    const original = (await mapVote({ id: scenario.mapVote.one.id })) as MapVote
    const result = await updateMapVote({
      id: original.id,
      input: { roundNumber: 3234896 },
    })

    expect(result.roundNumber).toEqual(3234896)
  })

  scenario('deletes a mapVote', async (scenario: StandardScenario) => {
    const original = (await deleteMapVote({
      id: scenario.mapVote.one.id,
    })) as MapVote
    const result = await mapVote({ id: original.id })

    expect(result).toEqual(null)
  })
})
