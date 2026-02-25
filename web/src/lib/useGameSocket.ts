import { useCallback, useEffect, useRef, useState } from 'react'

import { io, Socket } from 'socket.io-client'

export interface GameStateData {
  sessionId: string
  state: string
  roundNumber: number
  activeActorId?: string | null
  initiativeOrder?: string[]
  currentTurnIndex?: number
  activeDungeonKey?: string | null
  players?: PlayerStateData[]
}

export interface PlayerStateData {
  id: number
  playerName: string
  gridX?: number | null
  gridY?: number | null
  hpCurrent?: number | null
  hpMax?: number | null
  conditions?: string | null
  ready: boolean
  characterId?: number | null
}

export interface DiceRollData {
  sessionId: string
  roller: string
  rollerName: string
  diceType: string
  rolls: number[]
  total: number
  isPrivate: boolean
  isCritical: boolean
  isNat1: boolean
  label?: string
}

export interface CombatResultData {
  sessionId: string
  attackerId: string
  attackerName: string
  targetId: string
  targetName: string
  actionType: string
  hit: boolean
  damage?: number
  isCritical: boolean
  d20Roll?: number
  remainingHp?: number
  targetX?: number
  targetY?: number
  attackRoll?: {
    d20: number
    modifier: number
    total: number
    targetAC: number
    isHit: boolean
    isCritical: boolean
  }
  damageRoll?: {
    dice: string
    rolls: number[]
    modifier: number
    total: number
  } | null
}

export interface ChatMessageData {
  sessionId: string
  senderType: 'DM' | 'PLAYER' | 'SYSTEM'
  senderId?: string
  senderName: string
  message: string
  isPrivate: boolean
  recipientId?: string
}

export interface NarrativeData {
  sessionId: string
  text: string
  senderName: string
}

export interface TurnNotifyData {
  sessionId: string
  playerId: string
  playerName: string
  message: string
}

export interface PositionUpdateData {
  sessionId: string
  playerId: string
  playerName?: string
  gridX: number
  gridY: number
  path?: { x: number; y: number }[]
}

export interface HpUpdateData {
  sessionId: string
  targetId: string
  targetName: string
  oldHp: number
  newHp: number
  hpMax: number
  cause?: string
}

interface UseGameSocketOptions {
  sessionId: string
  playerId: string
  playerName: string
  role?: 'player' | 'dm'
  enabled?: boolean
}

export function useGameSocket({
  sessionId,
  playerId,
  playerName,
  role = 'player',
  enabled = true,
}: UseGameSocketOptions) {
  const socketRef = useRef<Socket | null>(null)
  const [connected, setConnected] = useState(false)
  const [gameState, setGameState] = useState<GameStateData | null>(null)
  const [narratives, setNarratives] = useState<NarrativeData[]>([])
  const [diceRolls, setDiceRolls] = useState<DiceRollData[]>([])
  const [chatMessages, setChatMessages] = useState<ChatMessageData[]>([])
  const [combatResults, setCombatResults] = useState<CombatResultData[]>([])
  const [turnNotification, setTurnNotification] =
    useState<TurnNotifyData | null>(null)
  const [positionUpdates, setPositionUpdates] = useState<PositionUpdateData[]>(
    []
  )
  const [hpUpdates, setHpUpdates] = useState<HpUpdateData[]>([])

  useEffect(() => {
    if (!enabled || !sessionId) return

    const apiUrl =
      process.env.REDWOOD_API_URL?.replace('/graphql', '') ||
      'http://localhost:8911'
    const socket = io(apiUrl, { transports: ['websocket', 'polling'] })
    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)
      socket.emit('lobby:join', { sessionId, playerId, playerName, role })
    })

    socket.on('disconnect', () => setConnected(false))

    socket.on('game:state', (data: GameStateData) => setGameState(data))

    socket.on('game:narrative', (data: NarrativeData) =>
      setNarratives((prev) => [...prev, data])
    )

    socket.on('game:dice-roll', (data: DiceRollData) =>
      setDiceRolls((prev) => [...prev.slice(-49), data])
    )

    socket.on('game:turn-notify', (data: TurnNotifyData) =>
      setTurnNotification(data)
    )

    socket.on('game:position-update', (data: PositionUpdateData) =>
      setPositionUpdates((prev) => [...prev.slice(-99), data])
    )

    socket.on('game:combat-result', (data: CombatResultData) =>
      setCombatResults((prev) => [...prev.slice(-49), data])
    )

    socket.on('game:chat', (data: ChatMessageData) =>
      setChatMessages((prev) => [...prev.slice(-199), data])
    )

    socket.on('game:hp-update', (data: HpUpdateData) =>
      setHpUpdates((prev) => [...prev.slice(-49), data])
    )

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [sessionId, playerId, playerName, role, enabled])

  const emit = useCallback(
    (event: string, data: unknown) => {
      socketRef.current?.emit(event, data)
    },
    []
  )

  const sendChat = useCallback(
    (message: string, isPrivate = false, recipientId?: string) => {
      emit('game:chat', {
        sessionId,
        senderType: role === 'dm' ? 'DM' : 'PLAYER',
        senderId: playerId,
        senderName: playerName,
        message,
        isPrivate,
        recipientId,
      })
    },
    [emit, sessionId, playerId, playerName, role]
  )

  const sendNarrative = useCallback(
    (text: string) => {
      emit('game:narrative', { sessionId, text, senderName: 'DM' })
    },
    [emit, sessionId]
  )

  const broadcastGameState = useCallback(
    (state: GameStateData) => {
      emit('game:state', state)
    },
    [emit]
  )

  const broadcastDiceRoll = useCallback(
    (roll: Omit<DiceRollData, 'sessionId'>) => {
      emit('game:dice-roll', { ...roll, sessionId })
    },
    [emit, sessionId]
  )

  const broadcastCombatResult = useCallback(
    (result: Omit<CombatResultData, 'sessionId'>) => {
      emit('game:combat-result', { ...result, sessionId })
    },
    [emit, sessionId]
  )

  const broadcastHpUpdate = useCallback(
    (update: Omit<HpUpdateData, 'sessionId'>) => {
      emit('game:hp-update', { ...update, sessionId })
    },
    [emit, sessionId]
  )

  const broadcastTurnNotify = useCallback(
    (notify: Omit<TurnNotifyData, 'sessionId'>) => {
      emit('game:turn-notify', { ...notify, sessionId })
    },
    [emit, sessionId]
  )

  const selectPosition = useCallback(
    (gridX: number, gridY: number) => {
      emit('player:position-select', {
        sessionId,
        playerId,
        gridX,
        gridY,
      })
    },
    [emit, sessionId, playerId]
  )

  const submitAction = useCallback(
    (
      actionType: string,
      options?: {
        targetId?: string
        targetX?: number
        targetY?: number
        path?: { x: number; y: number }[]
        params?: Record<string, unknown>
      }
    ) => {
      emit('player:action-submit', {
        sessionId,
        actorId: playerId,
        actionType,
        targetId: options?.targetId,
        targetX: options?.targetX,
        targetY: options?.targetY,
        path: options?.path,
        params: options?.params ?? {},
      })
    },
    [emit, sessionId, playerId]
  )

  return {
    connected,
    gameState,
    narratives,
    diceRolls,
    chatMessages,
    combatResults,
    turnNotification,
    positionUpdates,
    hpUpdates,
    emit,
    sendChat,
    sendNarrative,
    broadcastGameState,
    broadcastDiceRoll,
    broadcastCombatResult,
    broadcastHpUpdate,
    broadcastTurnNotify,
    selectPosition,
    submitAction,
    setTurnNotification,
  }
}
