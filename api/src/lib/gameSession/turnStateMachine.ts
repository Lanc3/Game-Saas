export type TurnState =
  | 'LOBBY'
  | 'POSITION_SELECT'
  | 'NARRATIVE'
  | 'ROLL_INITIATIVE'
  | 'PLAYER_TURN'
  | 'ENEMY_TURN'
  | 'RESOLVE'
  | 'END_ROUND'
  | 'TAVERN'
  | 'MAP_VOTE'
  | 'GAME_OVER'

export type TurnAction =
  | 'GAME_START'
  | 'POSITIONS_LOCKED'
  | 'NARRATIVE_DONE'
  | 'INITIATIVE_SET'
  | 'NEXT_PLAYER_TURN'
  | 'ALL_PLAYERS_DONE'
  | 'ENEMY_DONE'
  | 'RESOLVE_DONE'
  | 'ROUND_END'
  | 'DUNGEON_COMPLETE'
  | 'OPEN_MAP'
  | 'MAP_CHOSEN'
  | 'PARTY_WIPE'

export interface SessionState {
  state: TurnState
  roundNumber: number
  activeActorId?: string
  initiativeOrder: string[]
  currentTurnIndex: number
  activeDungeonKey?: string
  remainingLocations: string[]
  partyAlive: boolean
}

export const startCampaignState = (
  remainingLocations: string[],
  firstDungeonKey?: string
): SessionState => ({
  state: 'LOBBY',
  roundNumber: 0,
  initiativeOrder: [],
  currentTurnIndex: 0,
  activeDungeonKey: firstDungeonKey,
  remainingLocations,
  partyAlive: true,
})

export const transitionState = (
  current: SessionState,
  action: TurnAction,
  data?: {
    activeDungeonKey?: string
    initiativeOrder?: string[]
    nextActorId?: string
  }
): SessionState => {
  if (action === 'PARTY_WIPE') {
    return { ...current, state: 'GAME_OVER' as TurnState, partyAlive: false }
  }

  if (
    current.remainingLocations.length === 0 &&
    action === 'DUNGEON_COMPLETE'
  ) {
    return { ...current, state: 'GAME_OVER' as TurnState }
  }

  switch (current.state) {
    case 'LOBBY':
      if (action === 'GAME_START') {
        const dungeonKey =
          data?.activeDungeonKey || current.remainingLocations[0]
        return {
          ...current,
          state: 'POSITION_SELECT' as TurnState,
          activeDungeonKey: dungeonKey,
        }
      }
      break

    case 'POSITION_SELECT':
      if (action === 'POSITIONS_LOCKED') {
        return { ...current, state: 'NARRATIVE' as TurnState }
      }
      break

    case 'NARRATIVE':
      if (action === 'NARRATIVE_DONE') {
        return { ...current, state: 'ROLL_INITIATIVE' as TurnState }
      }
      break

    case 'ROLL_INITIATIVE':
      if (action === 'INITIATIVE_SET') {
        const order = data?.initiativeOrder || current.initiativeOrder
        return {
          ...current,
          state: 'PLAYER_TURN' as TurnState,
          initiativeOrder: order,
          currentTurnIndex: 0,
          activeActorId: order[0],
          roundNumber: current.roundNumber === 0 ? 1 : current.roundNumber,
        }
      }
      break

    case 'PLAYER_TURN':
      if (action === 'NEXT_PLAYER_TURN') {
        const nextIndex = current.currentTurnIndex + 1
        const order = current.initiativeOrder
        if (nextIndex < order.length) {
          return {
            ...current,
            currentTurnIndex: nextIndex,
            activeActorId: order[nextIndex],
          }
        }
        return current
      }
      if (action === 'ALL_PLAYERS_DONE') {
        return { ...current, state: 'ENEMY_TURN' as TurnState }
      }
      break

    case 'ENEMY_TURN':
      if (action === 'ENEMY_DONE') {
        return { ...current, state: 'RESOLVE' as TurnState }
      }
      break

    case 'RESOLVE':
      if (action === 'RESOLVE_DONE') {
        return { ...current, state: 'END_ROUND' as TurnState }
      }
      break

    case 'END_ROUND':
      if (action === 'ROUND_END') {
        return {
          ...current,
          state: 'NARRATIVE' as TurnState,
          roundNumber: current.roundNumber + 1,
          currentTurnIndex: 0,
        }
      }
      if (action === 'DUNGEON_COMPLETE') {
        const remaining = current.remainingLocations.filter(
          (loc) => loc !== current.activeDungeonKey
        )
        return {
          ...current,
          state: 'TAVERN' as TurnState,
          remainingLocations: remaining,
          activeDungeonKey: undefined,
        }
      }
      break

    case 'TAVERN':
      if (action === 'OPEN_MAP') {
        return { ...current, state: 'MAP_VOTE' as TurnState }
      }
      break

    case 'MAP_VOTE':
      if (action === 'MAP_CHOSEN') {
        const dungeonKey = data?.activeDungeonKey
        return {
          ...current,
          state: 'POSITION_SELECT' as TurnState,
          activeDungeonKey: dungeonKey,
          roundNumber: 0,
          currentTurnIndex: 0,
          initiativeOrder: [],
        }
      }
      break

    default:
      break
  }

  return current
}
