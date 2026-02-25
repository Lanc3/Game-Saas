import { useCallback, useEffect, useMemo, useState } from 'react'

import { Metadata, useMutation, useQuery } from '@redwoodjs/web'
import { toast } from '@redwoodjs/web/toast'

import { useAuth } from 'src/auth'
import type { DungeonDraft } from 'src/components/CampaignBuilder/types'
import CombatRollOverlay, {
  type AttackRollData,
  type DamageRollData,
} from 'src/components/CombatRollOverlay/CombatRollOverlay'
import IsometricDungeonView from 'src/components/IsometricDungeonView/IsometricDungeonView'
import { findPath, getReachableCells, pathCost } from 'src/game/pathfinding'
import { useGameSocket } from 'src/lib/useGameSocket'

const GM_LOBBY_QUERY = gql`
  query GmLobbyQuery($sessionCode: String!) {
    lobbyByCode(sessionCode: $sessionCode) {
      id
      sessionCode
      state
      currentPhase
      qrUrl
      campaignId
      minPlayers
      maxPlayers
      campaign {
        id
        title
        canonicalJson
        dungeons {
          id
          key
          name
          width
          height
          gridJson
          entities {
            id
            entityId
            type
            x
            y
            z
            data
          }
        }
      }
      players {
        id
        playerName
        ready
        userId
        characterId
        gridX
        gridY
        initiative
        turnOrder
        hpCurrent
        conditions
        character {
          id
          name
          class
          race
          level
          hpMax
          hpCurrent
          ac
          abilityScores
        }
      }
      sessions {
        id
        sessionId
        state
        roundNumber
        activeActorId
        initiativeOrder
        currentTurnIndex
        activeDungeonId
        phaseData
        sessionEnemies {
          id
          entityId
          name
          hpCurrent
          hpMax
          ac
          attackBonus
          damageDice
          damageBonus
          aiProfile
          gridX
          gridY
          isAlive
          challengeRating
        }
      }
    }
  }
`

const START_GAME = gql`
  mutation StartLobbyGameMutation($lobbyId: Int!, $force: Boolean) {
    startLobbyGame(lobbyId: $lobbyId, force: $force) {
      id
      sessionId
      state
    }
  }
`

const ADVANCE_PHASE = gql`
  mutation AdvancePhaseMutation($input: AdvancePhaseInput!) {
    advancePhase(input: $input) {
      id
      sessionId
      state
      roundNumber
      activeActorId
      initiativeOrder
      currentTurnIndex
      phaseData
    }
  }
`

const SUBMIT_ENEMY_ACTION = gql`
  mutation SubmitEnemyActionMutation($input: EnemyTurnActionInput!) {
    submitEnemyAction(input: $input) {
      id
      type
      payload
    }
  }
`

const SEND_CHAT = gql`
  mutation SendChatMessageMutation($input: SendChatMessageInput!) {
    sendChatMessage(input: $input) {
      id
      message
    }
  }
`

type GameMasterPageProps = { sessionCode: string }

interface SessionEnemy {
  id: number
  entityId: string
  name: string
  hpCurrent: number
  hpMax: number
  ac: number
  attackBonus: number
  damageDice: string
  damageBonus: number
  aiProfile: string
  gridX: number
  gridY: number
  isAlive: boolean
  challengeRating: string
}

const PHASE_LABELS: Record<string, string> = {
  LOBBY: 'Lobby - Waiting for Players',
  POSITION_SELECT: 'Position Selection',
  NARRATIVE: 'Narrative Phase',
  ROLL_INITIATIVE: 'Rolling Initiative',
  PLAYER_TURN: 'Player Turn',
  ENEMY_TURN: 'Enemy Turn',
  RESOLVE: 'Resolving Round',
  END_ROUND: 'End of Round',
  TAVERN: 'Tavern - Rest Phase',
  MAP_VOTE: 'Map Vote',
  GAME_OVER: 'Game Over',
}

const GameMasterPage = ({ sessionCode }: GameMasterPageProps) => {
  const { currentUser } = useAuth()
  const [narrativeText, setNarrativeText] = useState('')
  const [chatInput, setChatInput] = useState('')
  const [selectedEnemyId, setSelectedEnemyId] = useState<string | null>(null)
  const [selectedEnemyAction, setSelectedEnemyAction] = useState<string | null>(null)
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null)
  const [enemiesActedThisTurn, setEnemiesActedThisTurn] = useState<Set<string>>(new Set())
  const [enemyMovementUsed, setEnemyMovementUsed] = useState(false)
  const [combatOverlayVisible, setCombatOverlayVisible] = useState(false)
  const [combatAttackRoll, setCombatAttackRoll] = useState<AttackRollData | null>(null)
  const [combatDamageRoll, setCombatDamageRoll] = useState<DamageRollData | null>(null)
  const [combatAttackerName, setCombatAttackerName] = useState('')
  const [combatTargetName, setCombatTargetName] = useState('')

  const { data, refetch } = useQuery(GM_LOBBY_QUERY, {
    variables: { sessionCode },
    pollInterval: 3000,
  })

  const [startGame] = useMutation(START_GAME)
  const [advancePhase] = useMutation(ADVANCE_PHASE)
  const [submitEnemyActionMut] = useMutation(SUBMIT_ENEMY_ACTION)
  const [sendChatMutation] = useMutation(SEND_CHAT)

  const lobby = data?.lobbyByCode
  const session = lobby?.sessions?.[0]
  const players = lobby?.players || []
  const gameState = session?.state || lobby?.currentPhase || 'LOBBY'
  const sessionId = session?.sessionId || ''
  const enemies: SessionEnemy[] = session?.sessionEnemies || []
  const aliveEnemies = enemies.filter((e) => e.isAlive)

  const builderDungeons: DungeonDraft[] = useMemo(() => {
    const json = lobby?.campaign?.canonicalJson
    if (!json) return []
    try {
      const parsed = JSON.parse(json)
      if (parsed._builderVersion || parsed.meta) {
        return parsed.dungeons || []
      }
    } catch { /* ignore parse errors */ }
    return []
  }, [lobby?.campaign?.canonicalJson])

  const activeDungeonBase: DungeonDraft | null = useMemo(() => {
    if (builderDungeons.length === 0) return null
    if (session?.activeDungeonId) {
      return (
        builderDungeons.find((d) => d.id === session.activeDungeonId) ||
        builderDungeons[0]
      )
    }
    return builderDungeons[0]
  }, [builderDungeons, session?.activeDungeonId])

  const activeDungeon: DungeonDraft | null = useMemo(() => {
    if (!activeDungeonBase) return null
    if (enemies.length === 0) return activeDungeonBase
    const enemyMap = new Map(enemies.map((e) => [e.entityId, e]))
    const updatedEntities = activeDungeonBase.entities
      .map((ent) => {
        const se = enemyMap.get(ent.id)
        if (!se) return ent
        if (!se.isAlive) return null
        return { ...ent, x: se.gridX, y: se.gridY }
      })
      .filter(Boolean) as typeof activeDungeonBase.entities
    return { ...activeDungeonBase, entities: updatedEntities }
  }, [activeDungeonBase, enemies])

  const playerTokens = useMemo(() => {
    return players
      .filter((p) => p.ready && p.gridX != null && p.gridY != null)
      .map((p) => ({
        id: String(p.id),
        name: p.playerName,
        charClass: p.character?.class || 'Fighter',
        gridX: p.gridX!,
        gridY: p.gridY!,
        hpCurrent: p.hpCurrent ?? p.character?.hpCurrent ?? 10,
        hpMax: p.character?.hpMax ?? 10,
      }))
  }, [players])

  const initiativeOrder: string[] = useMemo(() => {
    if (!session?.initiativeOrder) return []
    try {
      return JSON.parse(session.initiativeOrder)
    } catch {
      return []
    }
  }, [session?.initiativeOrder])

  const activePlayer = useMemo(() => {
    if (!session?.activeActorId) return null
    return players.find((p) => String(p.id) === session.activeActorId)
  }, [session?.activeActorId, players])

  const selectedEnemy = useMemo(
    () => aliveEnemies.find((e) => e.entityId === selectedEnemyId) ?? null,
    [aliveEnemies, selectedEnemyId]
  )

  const obstacles = useMemo(() => {
    const set = new Set<string>()
    if (!activeDungeon) return set
    const tileSet = new Set(activeDungeon.tiles.map((t) => `${t.x},${t.y}`))
    for (let y = 0; y < activeDungeon.height; y++) {
      for (let x = 0; x < activeDungeon.width; x++) {
        if (!tileSet.has(`${x},${y}`)) {
          set.add(`${x},${y}`)
        }
      }
    }
    players.forEach((p) => {
      if (p.gridX != null && p.gridY != null) {
        set.add(`${p.gridX},${p.gridY}`)
      }
    })
    enemies.forEach((e) => {
      if (e.isAlive && e.entityId !== selectedEnemyId) {
        set.add(`${e.gridX},${e.gridY}`)
      }
    })
    return set
  }, [activeDungeon, players, enemies, selectedEnemyId])

  const highlightedCells = useMemo(() => {
    if (!selectedEnemy || !selectedEnemyAction || !activeDungeon) return undefined
    const gw = activeDungeon.width
    const gh = activeDungeon.height

    if (selectedEnemyAction === 'MOVE') {
      const rangeCells = 6
      const cells = getReachableCells(
        { x: selectedEnemy.gridX, y: selectedEnemy.gridY },
        rangeCells,
        gw,
        gh,
        obstacles
      )
      return new Set(cells.map((c) => `${c.x},${c.y}`))
    }

    if (selectedEnemyAction === 'ATTACK') {
      const meleeRange = 1
      const cells = getReachableCells(
        { x: selectedEnemy.gridX, y: selectedEnemy.gridY },
        meleeRange,
        gw,
        gh,
        new Set<string>()
      )
      return new Set(cells.map((c) => `${c.x},${c.y}`))
    }

    return undefined
  }, [selectedEnemy, selectedEnemyAction, activeDungeon, obstacles])

  const highlightMode = useMemo(() => {
    if (!selectedEnemyAction) return undefined
    if (selectedEnemyAction === 'MOVE') return 'movement' as const
    if (selectedEnemyAction === 'ATTACK') return 'attack' as const
    return undefined
  }, [selectedEnemyAction])

  const socket = useGameSocket({
    sessionId: sessionId,
    playerId: String(currentUser?.id || 'dm'),
    playerName: 'DM',
    role: 'dm',
    enabled: !!sessionId,
  })

  useEffect(() => {
    if (socket.gameState) {
      refetch()
    }
  }, [socket.gameState, refetch])

  useEffect(() => {
    if (gameState === 'ENEMY_TURN') {
      setEnemiesActedThisTurn(new Set())
      setSelectedEnemyId(null)
      setSelectedEnemyAction(null)
      setSelectedTargetId(null)
      setEnemyMovementUsed(false)
    }
  }, [gameState])

  useEffect(() => {
    setSelectedEnemyAction(null)
    setSelectedTargetId(null)
    setEnemyMovementUsed(false)
  }, [selectedEnemyId])

  const handleStartGame = useCallback(
    async (force = false) => {
      if (!lobby?.id) return
      try {
        await startGame({ variables: { lobbyId: lobby.id, force } })
        toast.success('Game started! Players entering dungeon...')
        await refetch()
      } catch (err: any) {
        const msg = err?.message || 'Failed to start game'
        toast.error(msg)
      }
    },
    [lobby?.id, startGame, refetch]
  )

  const handleAdvancePhase = useCallback(
    async (action: string, actionData?: Record<string, unknown>) => {
      if (!sessionId) return
      try {
        const result = await advancePhase({
          variables: {
            input: {
              sessionId,
              action,
              data: actionData ? JSON.stringify(actionData) : undefined,
            },
          },
        })
        const newState = result.data?.advancePhase?.state
        if (newState) {
          socket.broadcastGameState({
            sessionId,
            state: newState,
            roundNumber: result.data.advancePhase.roundNumber,
            activeActorId: result.data.advancePhase.activeActorId,
            currentTurnIndex: result.data.advancePhase.currentTurnIndex,
          })
        }
        await refetch()
      } catch {
        toast.error('Failed to advance phase')
      }
    },
    [sessionId, advancePhase, refetch, socket]
  )

  const handleEnemyAttack = useCallback(async () => {
    if (!sessionId || !selectedEnemyId || !selectedTargetId) return
    try {
      const result = await submitEnemyActionMut({
        variables: {
          input: {
            sessionId,
            enemyEntityId: selectedEnemyId,
            actionType: 'ATTACK',
            targetId: selectedTargetId,
          },
        },
      })

      const eventPayload = result.data?.submitEnemyAction?.payload
      let parsed: Record<string, any> = {}
      try { parsed = JSON.parse(eventPayload) } catch { /* empty */ }

      const attackRollData = parsed.attackRoll as AttackRollData | undefined
      const damageRollData = parsed.damageRoll as DamageRollData | null | undefined
      const attackerName = parsed.attackerName || selectedEnemy?.name || 'Enemy'
      const targetName = parsed.targetName || 'Player'

      socket.broadcastCombatResult({
        attackerId: `enemy-${selectedEnemyId}`,
        attackerName,
        targetId: selectedTargetId,
        targetName,
        actionType: 'ATTACK',
        hit: attackRollData?.isHit ?? false,
        damage: damageRollData?.total,
        isCritical: attackRollData?.isCritical ?? false,
        d20Roll: attackRollData?.d20,
        remainingHp: parsed.remainingHp as number | undefined,
        attackRoll: attackRollData,
        damageRoll: damageRollData,
      })

      if (attackRollData) {
        setCombatAttackerName(attackerName)
        setCombatTargetName(targetName)
        setCombatAttackRoll(attackRollData)
        setCombatDamageRoll(damageRollData ?? null)
        setCombatOverlayVisible(true)
      }

      setEnemiesActedThisTurn((prev) => new Set(prev).add(selectedEnemyId))
      setSelectedEnemyId(null)
      setSelectedEnemyAction(null)
      setSelectedTargetId(null)
      await refetch()
    } catch {
      toast.error('Enemy attack failed')
    }
  }, [sessionId, selectedEnemyId, selectedTargetId, selectedEnemy, submitEnemyActionMut, socket, refetch])

  const handleEnemyMove = useCallback(
    async (targetX: number, targetY: number) => {
      if (!sessionId || !selectedEnemyId || !selectedEnemy) return
      const path = findPath(
        { x: selectedEnemy.gridX, y: selectedEnemy.gridY },
        { x: targetX, y: targetY },
        activeDungeon?.width ?? 8,
        activeDungeon?.height ?? 8,
        obstacles
      )
      if (path.length === 0) {
        toast.error('No path to that cell')
        return
      }
      const cost = pathCost(path)
      if (cost > 30) {
        toast.error(`Too far (${cost}ft, max 30ft)`)
        return
      }
      try {
        await submitEnemyActionMut({
          variables: {
            input: {
              sessionId,
              enemyEntityId: selectedEnemyId,
              actionType: 'MOVE',
              targetX,
              targetY,
            },
          },
        })
        toast.success(`${selectedEnemy.name} moved to (${targetX}, ${targetY})`)
        setEnemyMovementUsed(true)
        setSelectedEnemyAction(null)
        await refetch()
      } catch {
        toast.error('Enemy move failed')
      }
    },
    [sessionId, selectedEnemyId, selectedEnemy, activeDungeon, obstacles, submitEnemyActionMut, refetch]
  )

  const handleEnemyDodge = useCallback(async () => {
    if (!sessionId || !selectedEnemyId || !selectedEnemy) return
    try {
      await submitEnemyActionMut({
        variables: {
          input: {
            sessionId,
            enemyEntityId: selectedEnemyId,
            actionType: 'DODGE',
          },
        },
      })
      toast.success(`${selectedEnemy.name} takes the Dodge action`)
      setEnemiesActedThisTurn((prev) => new Set(prev).add(selectedEnemyId))
      setSelectedEnemyId(null)
      setSelectedEnemyAction(null)
      await refetch()
    } catch {
      toast.error('Enemy dodge failed')
    }
  }, [sessionId, selectedEnemyId, selectedEnemy, submitEnemyActionMut, refetch])

  const handleEnemyEndTurn = useCallback(() => {
    if (!selectedEnemyId) return
    setEnemiesActedThisTurn((prev) => new Set(prev).add(selectedEnemyId))
    setSelectedEnemyId(null)
    setSelectedEnemyAction(null)
  }, [selectedEnemyId])

  const dungeonClickHandler = useMemo(() => {
    if (gameState !== 'ENEMY_TURN' || !selectedEnemyId || !selectedEnemyAction) return undefined

    if (selectedEnemyAction === 'MOVE') {
      return (x: number, y: number) => {
        handleEnemyMove(x, y)
      }
    }

    if (selectedEnemyAction === 'ATTACK') {
      return (x: number, y: number) => {
        const targetPlayer = players.find(
          (p) => p.gridX === x && p.gridY === y
        )
        if (targetPlayer) {
          setSelectedTargetId(String(targetPlayer.id))
        }
      }
    }

    return undefined
  }, [gameState, selectedEnemyId, selectedEnemyAction, handleEnemyMove, players])

  const handleCombatOverlayComplete = useCallback(() => {
    setCombatOverlayVisible(false)
    setCombatAttackRoll(null)
    setCombatDamageRoll(null)
  }, [])

  const handleSendNarrative = useCallback(() => {
    if (!narrativeText.trim() || !sessionId) return
    socket.sendNarrative(narrativeText)
    if (session) {
      sendChatMutation({
        variables: {
          input: {
            gameSessionId: session.id,
            senderType: 'DM',
            senderId: String(currentUser?.id || 'dm'),
            senderName: 'DM',
            message: narrativeText,
          },
        },
      })
    }
    setNarrativeText('')
  }, [narrativeText, sessionId, socket, session, sendChatMutation, currentUser])

  const handleSendChat = useCallback(() => {
    if (!chatInput.trim()) return
    socket.sendChat(chatInput)
    setChatInput('')
  }, [chatInput, socket])

  const handleDiceRoll = useCallback(
    (diceType: string) => {
      const sides = parseInt(diceType.replace('d', ''))
      const roll = Math.floor(Math.random() * sides) + 1
      socket.broadcastDiceRoll({
        roller: String(currentUser?.id || 'dm'),
        rollerName: 'DM',
        diceType,
        rolls: [roll],
        total: roll,
        isPrivate: false,
        isCritical: diceType === 'd20' && roll === 20,
        isNat1: diceType === 'd20' && roll === 1,
        label: `DM rolls ${diceType}`,
      })
      toast.success(`Rolled ${diceType}: ${roll}${roll === 20 && diceType === 'd20' ? ' (CRIT!)' : ''}`)
    },
    [socket, currentUser]
  )

  const readyCount = players.filter((p) => p.ready).length
  const allPositioned = players
    .filter((p) => p.ready)
    .every((p) => p.gridX != null && p.gridY != null)

  return (
    <>
      <Metadata title="Game Master" description="DM Control Panel" />

      {combatOverlayVisible && combatAttackRoll && (
        <CombatRollOverlay
          visible={combatOverlayVisible}
          attackerName={combatAttackerName}
          targetName={combatTargetName}
          attackRoll={combatAttackRoll}
          damageRoll={combatDamageRoll}
          onComplete={handleCombatOverlayComplete}
        />
      )}

      <div className="flex h-[calc(100vh-4rem)] flex-col gap-3">
        {/* Top status bar */}
        <div className="flex items-center justify-between rounded-lg border border-slate-700 bg-slate-900 px-4 py-2">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-semibold text-amber-400">
              {lobby?.campaign?.title || 'Game Session'}
            </h2>
            <span className="rounded-full bg-slate-800 px-3 py-0.5 text-xs font-medium text-slate-300">
              Code: {sessionCode}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-amber-900/40 px-3 py-0.5 text-xs font-semibold text-amber-300">
              {PHASE_LABELS[gameState] || gameState}
            </span>
            {session && (
              <span className="text-xs text-slate-400">
                Round {session.roundNumber}
              </span>
            )}
            <span
              className={`h-2 w-2 rounded-full ${socket.connected ? 'bg-green-500' : 'bg-red-500'}`}
              title={socket.connected ? 'Connected' : 'Disconnected'}
            />
          </div>
        </div>

        {/* Main 3-column layout */}
        <div className="flex min-h-0 flex-1 gap-3">
          {/* Left: Dungeon View */}
          <div className="flex w-1/2 flex-col rounded-lg border border-slate-700 bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-700 px-4 py-2">
              <h3 className="text-sm font-semibold text-slate-200">
                Dungeon View
                {activeDungeon && (
                  <span className="ml-2 text-xs font-normal text-slate-400">
                    — {activeDungeon.name}
                  </span>
                )}
              </h3>
              {builderDungeons.length > 1 && (
                <div className="flex gap-1">
                  {builderDungeons.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {/* could set activeDungeonId */}}
                      className={`rounded px-2 py-0.5 text-[10px] ${
                        activeDungeon?.id === d.id
                          ? 'bg-amber-600/30 text-amber-300'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {d.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="relative flex-1 overflow-hidden">
              {activeDungeon ? (
                <IsometricDungeonView
                  dungeon={activeDungeon}
                  playerTokens={playerTokens}
                  activePlayerId={session?.activeActorId}
                  highlightedEntityId={selectedEnemyId}
                  className="h-full w-full"
                  onCellClick={dungeonClickHandler}
                  highlightMode={highlightMode}
                  highlightedCells={highlightedCells}
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <div className="text-center">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1} className="mx-auto mb-2 h-10 w-10 text-slate-700">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6z" />
                    </svg>
                    <p className="text-xs text-slate-500">
                      {gameState === 'LOBBY'
                        ? 'Start the game to load the dungeon'
                        : 'No dungeons built for this campaign yet'}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-600">
                      Use the Campaign Builder to create dungeons
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Middle: Players + Enemies Panel */}
          <div className="flex w-1/4 flex-col rounded-lg border border-slate-700 bg-slate-900">
            <div className="border-b border-slate-700 px-4 py-2">
              <h3 className="text-sm font-semibold text-slate-200">
                Players ({readyCount}/{players.length})
              </h3>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              <ul className="space-y-2">
                {players.map((player) => {
                  const isActive =
                    session?.activeActorId === String(player.id)
                  const hp = player.hpCurrent ?? player.character?.hpCurrent
                  const hpMax = player.character?.hpMax
                  const hpPct =
                    hp != null && hpMax ? Math.max(0, (hp / hpMax) * 100) : 100
                  const isTargetSelected = selectedTargetId === String(player.id)
                  return (
                    <li
                      key={player.id}
                      className={`rounded-lg border p-2 transition-all ${
                        isTargetSelected
                          ? 'border-red-500/60 bg-red-900/20'
                          : isActive
                            ? 'border-amber-500/60 bg-amber-900/20'
                            : 'border-slate-700 bg-slate-800'
                      } ${
                        gameState === 'ENEMY_TURN' && selectedEnemyId && selectedEnemyAction === 'ATTACK'
                          ? 'cursor-pointer hover:border-red-500/40'
                          : ''
                      }`}
                      onClick={() => {
                        if (gameState === 'ENEMY_TURN' && selectedEnemyId && selectedEnemyAction === 'ATTACK') {
                          setSelectedTargetId(
                            isTargetSelected ? null : String(player.id)
                          )
                        }
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-200">
                          {player.playerName}
                          {isActive && (
                            <span className="ml-1 text-xs text-amber-400">
                              (active)
                            </span>
                          )}
                        </span>
                        <span
                          className={`text-xs ${player.ready ? 'text-green-400' : 'text-slate-500'}`}
                        >
                          {player.ready ? 'Ready' : 'Not ready'}
                        </span>
                      </div>
                      {player.character && (
                        <div className="mt-1 text-xs text-slate-400">
                          {player.character.name} &middot;{' '}
                          {player.character.race} {player.character.class} L
                          {player.character.level}
                          <span className="ml-2 text-slate-500">
                            AC {player.character.ac}
                          </span>
                        </div>
                      )}
                      {hpMax != null && (
                        <div className="mt-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-400">HP</span>
                            <span className="text-slate-300">
                              {hp ?? '?'}/{hpMax}
                            </span>
                          </div>
                          <div className="mt-0.5 h-1.5 rounded-full bg-slate-700">
                            <div
                              className={`h-full rounded-full transition-all ${
                                hpPct > 50
                                  ? 'bg-green-500'
                                  : hpPct > 25
                                    ? 'bg-yellow-500'
                                    : 'bg-red-500'
                              }`}
                              style={{ width: `${hpPct}%` }}
                            />
                          </div>
                        </div>
                      )}
                      {player.gridX != null && (
                        <div className="mt-1 text-xs text-slate-500">
                          Position: ({player.gridX}, {player.gridY})
                        </div>
                      )}
                      {player.conditions && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {JSON.parse(player.conditions).map(
                            (c: string, i: number) => (
                              <span
                                key={i}
                                className="rounded bg-purple-900/40 px-1.5 py-0.5 text-xs text-purple-300"
                              >
                                {c}
                              </span>
                            )
                          )}
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>

              {/* Initiative Order */}
              {initiativeOrder.length > 0 && (
                <div className="mt-4">
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Initiative Order
                  </h4>
                  <ol className="space-y-1">
                    {initiativeOrder.map((id, idx) => {
                      const player = players.find(
                        (p) => String(p.id) === id
                      )
                      const isActive = session?.currentTurnIndex === idx
                      return (
                        <li
                          key={id}
                          className={`flex items-center gap-2 rounded px-2 py-1 text-xs ${
                            isActive
                              ? 'bg-amber-900/30 text-amber-300'
                              : 'text-slate-400'
                          }`}
                        >
                          <span className="w-4 text-right font-mono">
                            {idx + 1}.
                          </span>
                          <span>
                            {player?.playerName || id}
                          </span>
                          {player?.initiative != null && (
                            <span className="ml-auto text-slate-500">
                              ({player.initiative})
                            </span>
                          )}
                        </li>
                      )
                    })}
                  </ol>
                </div>
              )}

              {/* Enemy List */}
              {enemies.length > 0 && (
                <div className="mt-4">
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-red-400">
                    Enemies ({aliveEnemies.length}/{enemies.length} alive)
                  </h4>
                  <ul className="space-y-2">
                    {enemies.map((enemy) => {
                      const hpPct = Math.max(0, (enemy.hpCurrent / enemy.hpMax) * 100)
                      const isSelected = selectedEnemyId === enemy.entityId
                      const hasActed = enemiesActedThisTurn.has(enemy.entityId)
                      return (
                        <li
                          key={enemy.entityId}
                          className={`rounded-lg border p-2 transition-all ${
                            !enemy.isAlive
                              ? 'border-slate-800 bg-slate-900 opacity-40'
                              : isSelected
                                ? 'border-red-500/60 bg-red-900/30'
                                : 'border-slate-700 bg-slate-800'
                          } ${
                            gameState === 'ENEMY_TURN' && enemy.isAlive && !hasActed
                              ? 'cursor-pointer hover:border-red-500/40'
                              : ''
                          }`}
                          onClick={() => {
                            if (gameState === 'ENEMY_TURN' && enemy.isAlive && !hasActed) {
                              setSelectedEnemyId(isSelected ? null : enemy.entityId)
                              setSelectedTargetId(null)
                            }
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <span className={`text-sm font-medium ${enemy.isAlive ? 'text-red-300' : 'text-slate-500 line-through'}`}>
                              {enemy.name}
                              {hasActed && enemy.isAlive && (
                                <span className="ml-1 text-xs text-slate-500">(done)</span>
                              )}
                            </span>
                            <span className="text-xs text-slate-500">
                              CR {enemy.challengeRating}
                            </span>
                          </div>
                          <div className="mt-1 text-xs text-slate-500">
                            AC {enemy.ac} | +{enemy.attackBonus} | {enemy.damageDice}+{enemy.damageBonus}
                          </div>
                          {enemy.isAlive && (
                            <div className="mt-1.5">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-slate-400">HP</span>
                                <span className="text-slate-300">
                                  {enemy.hpCurrent}/{enemy.hpMax}
                                </span>
                              </div>
                              <div className="mt-0.5 h-1.5 rounded-full bg-slate-700">
                                <div
                                  className={`h-full rounded-full transition-all ${
                                    hpPct > 50
                                      ? 'bg-red-500'
                                      : hpPct > 25
                                        ? 'bg-orange-500'
                                        : 'bg-red-800'
                                  }`}
                                  style={{ width: `${hpPct}%` }}
                                />
                              </div>
                            </div>
                          )}
                          {!enemy.isAlive && (
                            <div className="mt-1 text-xs text-slate-600">Dead</div>
                          )}
                          <div className="mt-1 text-xs text-slate-600">
                            ({enemy.gridX}, {enemy.gridY})
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Right: DM Controls */}
          <div className="flex w-1/4 flex-col rounded-lg border border-slate-700 bg-slate-900">
            <div className="border-b border-slate-700 px-4 py-2">
              <h3 className="text-sm font-semibold text-slate-200">
                DM Controls
              </h3>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-3">
              {/* Phase Controls */}
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Phase Controls
                </h4>
                <div className="flex flex-col gap-1.5">
                  {gameState === 'LOBBY' && (
                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => handleStartGame(false)}
                        disabled={
                          readyCount < (lobby?.minPlayers ?? 1)
                        }
                        className="rounded-md bg-green-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-green-600 disabled:opacity-40"
                      >
                        Start Game ({readyCount}/{lobby?.minPlayers ?? 1} ready)
                      </button>
                      {readyCount < (lobby?.minPlayers ?? 1) && (
                        <p className="text-[10px] text-slate-400">
                          Need {(lobby?.minPlayers ?? 1) - readyCount} more
                          ready player(s)
                        </p>
                      )}
                      {readyCount === 0 && (
                        <button
                          type="button"
                          onClick={() => handleStartGame(true)}
                          className="rounded-md border border-amber-700/50 bg-slate-800 px-3 py-1.5 text-[10px] font-medium text-amber-400 transition-colors hover:bg-slate-700"
                        >
                          Force Start (DM Override)
                        </button>
                      )}
                    </div>
                  )}
                  {gameState === 'POSITION_SELECT' && (
                    <button
                      type="button"
                      onClick={() => handleAdvancePhase('POSITIONS_LOCKED')}
                      disabled={!allPositioned}
                      className="rounded-md bg-blue-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-600 disabled:opacity-40"
                    >
                      Lock Positions
                    </button>
                  )}
                  {gameState === 'NARRATIVE' && (
                    <button
                      type="button"
                      onClick={() => handleAdvancePhase('NARRATIVE_DONE')}
                      className="rounded-md bg-purple-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-purple-600"
                    >
                      Begin Combat
                    </button>
                  )}
                  {gameState === 'ROLL_INITIATIVE' && (
                    <button
                      type="button"
                      onClick={() => handleAdvancePhase('INITIATIVE_SET')}
                      className="rounded-md bg-amber-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-amber-600"
                    >
                      Roll Initiative
                    </button>
                  )}
                  {gameState === 'PLAYER_TURN' && (
                    <>
                      <div className="rounded bg-slate-800 px-2 py-1.5 text-xs text-amber-300">
                        Current: {activePlayer?.playerName || 'Unknown'}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleAdvancePhase('NEXT_PLAYER_TURN')
                        }
                        className="rounded-md bg-slate-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-600"
                      >
                        Next Player Turn
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleAdvancePhase('ALL_PLAYERS_DONE')
                        }
                        className="rounded-md bg-red-800 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-red-700"
                      >
                        End Player Phase
                      </button>
                    </>
                  )}
                  {gameState === 'ENEMY_TURN' && (
                    <>
                      <div className="rounded-lg border border-red-700/40 bg-red-900/10 p-2">
                        <p className="mb-2 text-xs font-semibold text-red-300">
                          Enemy Turn
                        </p>
                        {!selectedEnemyId && (
                          <p className="text-[10px] text-slate-400">
                            Select an enemy from the list to control
                          </p>
                        )}
                        {selectedEnemyId && !selectedEnemyAction && (
                          <div className="space-y-2">
                            <p className="text-[10px] text-slate-300">
                              Controlling <span className="font-medium text-red-300">{selectedEnemy?.name}</span>
                            </p>
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                disabled={enemyMovementUsed}
                                onClick={() => {
                                  setSelectedEnemyAction('MOVE')
                                  toast('Click a cell on the board to move')
                                }}
                                className="flex flex-col items-center rounded-md bg-blue-700 px-2 py-2 text-xs font-medium text-white transition-all hover:bg-blue-600 disabled:opacity-30"
                              >
                                <span className="text-base">🏃</span>
                                <span className="mt-0.5">Move</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedEnemyAction('ATTACK')
                                  toast('Click a player on the board to attack')
                                }}
                                className="flex flex-col items-center rounded-md bg-red-700 px-2 py-2 text-xs font-medium text-white transition-all hover:bg-red-600"
                              >
                                <span className="text-base">⚔️</span>
                                <span className="mt-0.5">Attack</span>
                              </button>
                              <button
                                type="button"
                                onClick={handleEnemyDodge}
                                className="flex flex-col items-center rounded-md bg-slate-700 px-2 py-2 text-xs font-medium text-white transition-all hover:bg-slate-600"
                              >
                                <span className="text-base">🛡️</span>
                                <span className="mt-0.5">Dodge</span>
                              </button>
                              <button
                                type="button"
                                onClick={handleEnemyEndTurn}
                                className="flex flex-col items-center rounded-md bg-slate-800 px-2 py-2 text-xs font-medium text-slate-300 transition-all hover:bg-slate-700"
                              >
                                <span className="text-base">⏭️</span>
                                <span className="mt-0.5">End Turn</span>
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedEnemyId(null)
                                setSelectedEnemyAction(null)
                              }}
                              className="w-full rounded-md bg-slate-800 px-3 py-1 text-[10px] text-slate-400 hover:bg-slate-700"
                            >
                              Deselect
                            </button>
                          </div>
                        )}
                        {selectedEnemyId && selectedEnemyAction === 'MOVE' && (
                          <div className="space-y-1.5">
                            <p className="text-[10px] text-slate-300">
                              <span className="font-medium text-red-300">{selectedEnemy?.name}</span>
                              {' — click a blue cell on the board to move (30ft max)'}
                            </p>
                            <button
                              type="button"
                              onClick={() => setSelectedEnemyAction(null)}
                              className="w-full rounded-md bg-slate-800 px-3 py-1.5 text-[10px] text-slate-400 hover:bg-slate-700"
                            >
                              Cancel Move
                            </button>
                          </div>
                        )}
                        {selectedEnemyId && selectedEnemyAction === 'ATTACK' && !selectedTargetId && (
                          <div className="space-y-1.5">
                            <p className="text-[10px] text-slate-300">
                              <span className="font-medium text-red-300">{selectedEnemy?.name}</span>
                              {' — click a player on the board or in the list to target'}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedEnemyAction(null)
                                setSelectedTargetId(null)
                              }}
                              className="w-full rounded-md bg-slate-800 px-3 py-1.5 text-[10px] text-slate-400 hover:bg-slate-700"
                            >
                              Cancel Attack
                            </button>
                          </div>
                        )}
                        {selectedEnemyId && selectedEnemyAction === 'ATTACK' && selectedTargetId && (
                          <div className="space-y-1.5">
                            <p className="text-[10px] text-slate-300">
                              <span className="font-medium text-red-300">{selectedEnemy?.name}</span>
                              {' attacks '}
                              <span className="font-medium text-amber-300">
                                {players.find((p) => String(p.id) === selectedTargetId)?.playerName}
                              </span>
                            </p>
                            <button
                              type="button"
                              onClick={handleEnemyAttack}
                              className="w-full rounded-md bg-red-700 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-red-600"
                            >
                              Confirm Attack!
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedEnemyAction(null)
                                setSelectedTargetId(null)
                              }}
                              className="w-full rounded-md bg-slate-800 px-3 py-1.5 text-[10px] text-slate-400 hover:bg-slate-700"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                        <div className="mt-2 text-[10px] text-slate-500">
                          {enemiesActedThisTurn.size}/{aliveEnemies.length} enemies acted
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAdvancePhase('ENEMY_DONE')}
                        className="rounded-md bg-red-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-red-600"
                      >
                        End All Enemy Turns
                      </button>
                    </>
                  )}
                  {gameState === 'RESOLVE' && (
                    <button
                      type="button"
                      onClick={() => handleAdvancePhase('RESOLVE_DONE')}
                      className="rounded-md bg-slate-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-600"
                    >
                      Resolve Round
                    </button>
                  )}
                  {gameState === 'END_ROUND' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleAdvancePhase('ROUND_END')}
                        className="rounded-md bg-blue-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-600"
                      >
                        Next Round
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleAdvancePhase('DUNGEON_COMPLETE')
                        }
                        className="rounded-md bg-green-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-green-600"
                      >
                        Dungeon Complete
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdvancePhase('PARTY_WIPE')}
                        className="rounded-md bg-red-900 px-3 py-2 text-xs font-medium text-red-300 transition-colors hover:bg-red-800"
                      >
                        Party Wipe
                      </button>
                    </>
                  )}
                  {gameState === 'TAVERN' && (
                    <button
                      type="button"
                      onClick={() => handleAdvancePhase('OPEN_MAP')}
                      className="rounded-md bg-amber-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-amber-600"
                    >
                      Open Map Vote
                    </button>
                  )}
                </div>
              </div>

              {/* Narrative Panel */}
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Narration
                </h4>
                <textarea
                  value={narrativeText}
                  onChange={(e) => setNarrativeText(e.target.value)}
                  placeholder="Describe the scene..."
                  className="h-20 w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSendNarrative}
                  disabled={!narrativeText.trim()}
                  className="mt-1 w-full rounded-md bg-amber-700 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-amber-600 disabled:opacity-40"
                >
                  Broadcast Narration
                </button>
              </div>

              {/* Dice Roller */}
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Quick Roll
                </h4>
                <div className="grid grid-cols-3 gap-1.5">
                  {['d4', 'd6', 'd8', 'd10', 'd12', 'd20'].map((dice) => (
                    <button
                      key={dice}
                      type="button"
                      onClick={() => handleDiceRoll(dice)}
                      className="rounded-md bg-slate-800 px-2 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
                    >
                      {dice}
                    </button>
                  ))}
                </div>
              </div>

              {/* QR Code for players */}
              {lobby?.qrUrl && gameState === 'LOBBY' && (
                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Player Join
                  </h4>
                  <div className="flex flex-col items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 p-3">
                    <img
                      src={lobby.qrUrl}
                      alt="QR Code"
                      className="h-24 w-24 rounded"
                    />
                    <span className="font-mono text-sm text-slate-300">
                      {sessionCode}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom: Game Log / Chat */}
        <div className="flex h-48 flex-col rounded-lg border border-slate-700 bg-slate-900">
          <div className="border-b border-slate-700 px-4 py-1.5">
            <h3 className="text-xs font-semibold text-slate-200">
              Game Log
            </h3>
          </div>
          <div className="flex min-h-0 flex-1">
            <div className="flex-1 overflow-y-auto p-3">
              <div className="space-y-1">
                {socket.narratives.map((n, i) => (
                  <p key={`n-${i}`} className="text-xs text-amber-400">
                    <span className="font-semibold">[{n.senderName}]</span>{' '}
                    {n.text}
                  </p>
                ))}
                {socket.chatMessages.map((msg, i) => (
                  <p
                    key={`c-${i}`}
                    className={`text-xs ${
                      msg.senderType === 'DM'
                        ? 'text-amber-400'
                        : msg.senderType === 'SYSTEM'
                          ? 'text-slate-500'
                          : 'text-slate-300'
                    }`}
                  >
                    <span className="font-semibold">[{msg.senderName}]</span>{' '}
                    {msg.message}
                  </p>
                ))}
                {socket.diceRolls.map((roll, i) => (
                  <p
                    key={`r-${i}`}
                    className={`text-xs ${roll.isCritical ? 'font-bold text-yellow-400' : roll.isNat1 ? 'text-red-400' : 'text-blue-400'}`}
                  >
                    {roll.rollerName} rolled {roll.diceType}: {roll.total}
                    {roll.isCritical ? ' CRITICAL!' : ''}
                    {roll.isNat1 ? ' NAT 1!' : ''}
                  </p>
                ))}
                {socket.combatResults.map((cr, i) => (
                  <p
                    key={`cr-${i}`}
                    className={`text-xs ${cr.hit ? 'text-red-400' : 'text-slate-500'}`}
                  >
                    {cr.attackerName} attacks {cr.targetName}:{' '}
                    {cr.hit
                      ? `Hit for ${cr.damage} damage${cr.isCritical ? ' (CRIT!)' : ''}`
                      : 'Miss!'}
                  </p>
                ))}
              </div>
            </div>
            <div className="flex w-72 flex-col border-l border-slate-700 p-2">
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                  placeholder="Send message..."
                  className="flex-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSendChat}
                  className="rounded bg-amber-700 px-2 py-1 text-xs text-white hover:bg-amber-600"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default GameMasterPage
