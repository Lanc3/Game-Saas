import { transitionState } from 'src/lib/gameSession/turnStateMachine'

describe('full encounter phase loop', () => {
  it('transitions tavern -> map -> combat loop -> tavern', () => {
    let state = {
      state: 'TAVERN' as const,
      roundNumber: 0,
      remainingLocations: ['cavern'],
      partyAlive: true,
    }

    state = transitionState(state, 'OPEN_MAP')
    expect(state.state).toBe('MAP_VOTE')

    state = transitionState(state, 'MAP_CHOSEN')
    expect(state.state).toBe('START_ROUND')

    state = transitionState(state, 'START_ROUND')
    state = transitionState(state, 'PLAYER_DONE')
    state = transitionState(state, 'ENEMY_DONE')
    state = transitionState(state, 'RESOLVE_DONE')
    state = transitionState(state, 'DUNGEON_COMPLETE')
    expect(state.state).toBe('TAVERN')
  })
})
