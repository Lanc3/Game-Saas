import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { Link, routes } from '@redwoodjs/router'
import { Metadata, useMutation, useQuery } from '@redwoodjs/web'
import { toast } from '@redwoodjs/web/toast'

import { useAuth } from 'src/auth'
import ActionPanel from 'src/components/ActionPanel/ActionPanel'
import type { DungeonDraft } from 'src/components/CampaignBuilder/types'
import CharacterCharacterWizard from 'src/components/CharacterCharacterWizard/CharacterCharacterWizard'
import CombatRollOverlay, {
  type AttackRollData,
  type DamageRollData,
} from 'src/components/CombatRollOverlay/CombatRollOverlay'
import InitiativeTracker from 'src/components/InitiativeTracker/InitiativeTracker'
import IsometricDungeonView, {
  type AnimatingToken,
} from 'src/components/IsometricDungeonView/IsometricDungeonView'
import LevelUpPopup from 'src/components/LevelUpPopup/LevelUpPopup'
import NarrativeOverlay from 'src/components/NarrativeOverlay/NarrativeOverlay'
import PlayerHUD from 'src/components/PlayerHUD/PlayerHUD'
import TurnNotification from 'src/components/TurnNotification/TurnNotification'
import { Button, Card } from 'src/components/ui'
import { findPath, getReachableCells, pathCost } from 'src/game/pathfinding'
import { useGameSocket } from 'src/lib/useGameSocket'

const LOBBY_BY_CODE_QUERY = gql`
  query LobbyByCodeQuery($sessionCode: String!) {
    lobbyByCode(sessionCode: $sessionCode) {
      id
      sessionCode
      state
      currentPhase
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
          gridX
          gridY
          isAlive
          challengeRating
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
    }
  }
`

const JOIN_LOBBY_MUTATION = gql`
  mutation JoinLobbyMutation($input: JoinLobbyInput!) {
    joinLobby(input: $input) {
      id
      lobbyId
      playerName
      ready
    }
  }
`

const SET_READY_MUTATION = gql`
  mutation SetLobbyReadyMutation($lobbyPlayerId: Int!, $ready: Boolean!) {
    setLobbyReady(lobbyPlayerId: $lobbyPlayerId, ready: $ready) {
      id
      ready
    }
  }
`

const CREATE_CHARACTER_SHEET = gql`
  mutation CreateCharacterSheetMutation($input: CreateCharacterSheetInput!) {
    createCharacterSheet(input: $input) {
      id
      name
      class
      race
    }
  }
`

const SELECT_POSITION = gql`
  mutation SelectPositionMutation($input: SelectPositionInput!) {
    selectPosition(input: $input) {
      id
      gridX
      gridY
    }
  }
`

const SUBMIT_ACTION = gql`
  mutation SubmitPlayerActionMutation($input: PlayerTurnActionInput!) {
    submitPlayerAction(input: $input) {
      id
      type
      payload
      rolls
    }
  }
`

const ANIM_TILE_W = 64
const ANIM_TILE_H = 32
const CELL_DURATION_MS = 180

type PlayerLobbyPageProps = {
  sessionCode: string
}

const PlayerLobbyPage = ({ sessionCode }: PlayerLobbyPageProps) => {
  const { currentUser } = useAuth()
  const [playerName, setPlayerName] = useState('')
  const [lobbyPlayerId, setLobbyPlayerId] = useState<number | null>(null)
  const [showWizard, setShowWizard] = useState(false)
  const [hasCharacter, setHasCharacter] = useState(false)
  const [selectedAction, setSelectedAction] = useState<string | null>(null)
  const [actionUsed, setActionUsed] = useState(false)
  const [bonusActionUsed, setBonusActionUsed] = useState(false)
  const [movementRemaining, setMovementRemaining] = useState(30)
  const [narrativeVisible, setNarrativeVisible] = useState(false)

  // Combat roll overlay state
  const [combatOverlayVisible, setCombatOverlayVisible] = useState(false)
  const [combatAttackerName, setCombatAttackerName] = useState('')
  const [combatTargetName, setCombatTargetName] = useState('')
  const [combatAttackRoll, setCombatAttackRoll] = useState<AttackRollData | null>(null)
  const [combatDamageRoll, setCombatDamageRoll] = useState<DamageRollData | null>(null)
  const pendingCombatCallback = useRef<(() => void) | null>(null)

  // Level-up popup state
  const [levelUpVisible, setLevelUpVisible] = useState(false)
  const [levelUpData, setLevelUpData] = useState<{
    characterName: string
    newLevel: number
    newHpMax: number
  } | null>(null)

  const { data, refetch } = useQuery(LOBBY_BY_CODE_QUERY, {
    variables: { sessionCode },
    pollInterval: 3000,
  })
  const lobby = data?.lobbyByCode
  const session = lobby?.sessions?.[0]
  const players = lobby?.players || []
  const gameState = session?.state || lobby?.currentPhase || 'LOBBY'
  const sessionId = session?.sessionId || ''

  const socket = useGameSocket({
    sessionId,
    playerId: String(lobbyPlayerId || currentUser?.id || ''),
    playerName: playerName || 'Player',
    role: 'player',
    enabled: !!sessionId,
  })

  useEffect(() => {
    if (!lobby?.players || typeof currentUser?.id !== 'number') return
    const me = lobby.players.find(
      (p: { userId?: number }) => p.userId === currentUser.id
    )
    if (me) {
      setLobbyPlayerId(me.id)
      setPlayerName(me.playerName)
      setHasCharacter(!!me.characterId)
      if (me.characterId) setShowWizard(false)
    }
  }, [lobby?.players, currentUser?.id])

  useEffect(() => {
    if (socket.gameState) {
      refetch()
    }
  }, [socket.gameState, refetch])

  useEffect(() => {
    if (socket.narratives.length > 0) {
      setNarrativeVisible(true)
    }
  }, [socket.narratives])

  // Handle incoming combat results from other players -- show overlay
  const lastCombatRef = useRef<number>(0)
  useEffect(() => {
    if (socket.combatResults.length === 0) return
    const latest = socket.combatResults[socket.combatResults.length - 1]
    const idx = socket.combatResults.length
    if (idx <= lastCombatRef.current) return
    lastCombatRef.current = idx

    if (latest.attackRoll) {
      showCombatOverlay(
        latest.attackerName,
        latest.targetName,
        latest.attackRoll,
        latest.damageRoll ?? null,
        () => {
          refetch()
        }
      )
    }
  }, [socket.combatResults]) // eslint-disable-line react-hooks/exhaustive-deps

  // Animate remote player movements received via socket
  const lastPosUpdateRef = useRef<number>(0)
  useEffect(() => {
    if (socket.positionUpdates.length === 0) return
    const idx = socket.positionUpdates.length
    if (idx <= lastPosUpdateRef.current) return
    const latest = socket.positionUpdates[idx - 1]
    lastPosUpdateRef.current = idx

    if (latest.playerId === String(lobbyPlayerId)) return

    if (latest.path && latest.path.length > 0) {
      const remotePlayer = players.find((p) => String(p.id) === latest.playerId)
      const startPoint = remotePlayer?.gridX != null && remotePlayer?.gridY != null
        ? { x: remotePlayer.gridX, y: remotePlayer.gridY }
        : latest.path[0]
      const fullPath = [startPoint, ...latest.path]

      startMoveAnimation(
        latest.playerId,
        fullPath,
        remotePlayer?.character?.class,
        latest.playerName || remotePlayer?.playerName || 'Player',
        remotePlayer?.hpCurrent ?? remotePlayer?.character?.hpCurrent,
        remotePlayer?.character?.hpMax,
        () => { refetch() }
      )
    } else {
      refetch()
    }
  }, [socket.positionUpdates]) // eslint-disable-line react-hooks/exhaustive-deps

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

  const sessionEnemiesList = session?.sessionEnemies || []

  const activeDungeon: DungeonDraft | null = useMemo(() => {
    if (!activeDungeonBase) return null
    if (sessionEnemiesList.length === 0) return activeDungeonBase
    const enemyMap = new Map(
      sessionEnemiesList.map((e: { entityId: string; gridX: number; gridY: number; isAlive: boolean }) => [e.entityId, e])
    )
    const updatedEntities = activeDungeonBase.entities
      .map((ent) => {
        const se = enemyMap.get(ent.id)
        if (!se) return ent
        if (!se.isAlive) return null
        return { ...ent, x: se.gridX, y: se.gridY }
      })
      .filter(Boolean) as typeof activeDungeonBase.entities
    return { ...activeDungeonBase, entities: updatedEntities }
  }, [activeDungeonBase, sessionEnemiesList])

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

  const myPlayer = useMemo(
    () => players.find((p) => p.id === lobbyPlayerId),
    [players, lobbyPlayerId]
  )
  const myCharacter = myPlayer?.character

  const initiativeOrder: string[] = useMemo(() => {
    if (!session?.initiativeOrder) return []
    try {
      return JSON.parse(session.initiativeOrder)
    } catch {
      return []
    }
  }, [session?.initiativeOrder])

  const isMyTurn = useMemo(() => {
    if (gameState !== 'PLAYER_TURN' || !session?.activeActorId) return false
    return session.activeActorId === String(lobbyPlayerId)
  }, [gameState, session?.activeActorId, lobbyPlayerId])

  useEffect(() => {
    if (isMyTurn) {
      setActionUsed(false)
      setBonusActionUsed(false)
      setMovementRemaining(30)
      setSelectedAction(null)
    }
  }, [isMyTurn])

  const [joinLobby] = useMutation(JOIN_LOBBY_MUTATION)
  const [setReady] = useMutation(SET_READY_MUTATION)
  const [createCharacterSheet] = useMutation(CREATE_CHARACTER_SHEET)
  const [selectPositionMut] = useMutation(SELECT_POSITION)
  const [submitActionMut] = useMutation(SUBMIT_ACTION)

  // Build obstacle set for pathfinding
  const obstacles = useMemo(() => {
    const set = new Set<string>()
    if (!activeDungeon) return set
    const tileSet = new Set(
      activeDungeon.tiles.map((t) => `${t.x},${t.y}`)
    )
    for (let y = 0; y < activeDungeon.height; y++) {
      for (let x = 0; x < activeDungeon.width; x++) {
        if (!tileSet.has(`${x},${y}`)) {
          set.add(`${x},${y}`)
        }
      }
    }
    players.forEach((p) => {
      if (p.gridX != null && p.gridY != null && p.id !== lobbyPlayerId) {
        set.add(`${p.gridX},${p.gridY}`)
      }
    })
    return set
  }, [activeDungeon, players, lobbyPlayerId])

  const handleJoin = async () => {
    const result = await joinLobby({
      variables: { input: { sessionCode, playerName } },
    })
    setLobbyPlayerId(result.data?.joinLobby?.id ?? null)
    setShowWizard(true)
    toast.success('Joined lobby')
    await refetch()
  }

  const handleReady = async (ready: boolean) => {
    if (!lobbyPlayerId) return
    await setReady({ variables: { lobbyPlayerId, ready } })
    await refetch()
  }

  const handleCharacterCreate = async (payload: {
    name: string
    race: string
    className: string
    generationMode: '4d6' | 'point-buy'
  }) => {
    await createCharacterSheet({
      variables: {
        input: {
          name: payload.name,
          race: payload.race,
          class: payload.className,
          generationMode: payload.generationMode,
          equipment: '[]',
          features: '[]',
          proficiencies: '[]',
          savingThrows: '[]',
          spells: '[]',
        },
      },
    })
    setHasCharacter(true)
    setShowWizard(false)
    toast.success('Character created')
  }

  const handlePositionSelect = useCallback(
    async (gridX: number, gridY: number) => {
      if (!sessionId || !lobbyPlayerId) return
      await selectPositionMut({
        variables: {
          input: { sessionId, lobbyPlayerId, gridX, gridY },
        },
      })
      socket.selectPosition(gridX, gridY)
      toast.success(`Position set: (${gridX}, ${gridY})`)
      await refetch()
    },
    [sessionId, lobbyPlayerId, selectPositionMut, socket, refetch]
  )

  const showCombatOverlay = useCallback(
    (
      attackerName: string,
      targetName: string,
      attackRoll: AttackRollData,
      damageRoll: DamageRollData | null,
      onComplete: () => void
    ) => {
      setCombatAttackerName(attackerName)
      setCombatTargetName(targetName)
      setCombatAttackRoll(attackRoll)
      setCombatDamageRoll(damageRoll)
      pendingCombatCallback.current = onComplete
      setCombatOverlayVisible(true)
    },
    []
  )

  const handleCombatOverlayComplete = useCallback(() => {
    setCombatOverlayVisible(false)
    pendingCombatCallback.current?.()
    pendingCombatCallback.current = null
  }, [])

  // ---- ANIMATION ENGINE ----
  const [animatingTokens, setAnimatingTokens] = useState<AnimatingToken[]>([])
  const animFrameRef = useRef<number>(0)

  const toScreen = useCallback((gx: number, gy: number) => ({
    sx: (gx - gy) * (ANIM_TILE_W / 2),
    sy: (gx + gy) * (ANIM_TILE_H / 2),
  }), [])

  const startMoveAnimation = useCallback(
    (
      tokenId: string,
      path: { x: number; y: number }[],
      charClass: string | undefined,
      name: string,
      hpCurrent: number | undefined,
      hpMax: number | undefined,
      onComplete?: () => void
    ) => {
      if (path.length === 0) {
        onComplete?.()
        return
      }

      const firstCellScreen = toScreen(path[0].x, path[0].y)

      const initialToken: AnimatingToken = {
        id: tokenId,
        screenX: firstCellScreen.sx,
        screenY: firstCellScreen.sy,
        charClass,
        name,
        animFrame: 0,
        facingLeft: false,
        hpCurrent,
        hpMax,
      }

      setAnimatingTokens((prev) => [...prev.filter((t) => t.id !== tokenId), initialToken])

      let segmentIndex = 0
      let segmentProgress = 0
      let lastTimestamp: number | null = null
      let frameCounter = 0

      const fullPath = path

      const animate = (timestamp: number) => {
        if (lastTimestamp === null) lastTimestamp = timestamp
        const dt = timestamp - lastTimestamp
        lastTimestamp = timestamp

        segmentProgress += dt

        if (segmentProgress >= CELL_DURATION_MS) {
          segmentProgress -= CELL_DURATION_MS
          segmentIndex++
        }

        if (segmentIndex >= fullPath.length - 1) {
          setAnimatingTokens((prev) => prev.filter((t) => t.id !== tokenId))
          onComplete?.()
          return
        }

        const from = fullPath[segmentIndex]
        const to = fullPath[segmentIndex + 1]
        const t = Math.min(segmentProgress / CELL_DURATION_MS, 1)

        const interpGX = from.x + (to.x - from.x) * t
        const interpGY = from.y + (to.y - from.y) * t
        const pos = toScreen(interpGX, interpGY)

        const facingLeft = to.x < from.x || (to.x === from.x && to.y < from.y)

        frameCounter++
        const animFrame = Math.floor(frameCounter / 3) % 10

        setAnimatingTokens((prev) =>
          prev.map((tok) =>
            tok.id === tokenId
              ? { ...tok, screenX: pos.sx, screenY: pos.sy, animFrame, facingLeft }
              : tok
          )
        )

        animFrameRef.current = requestAnimationFrame(animate)
      }

      animFrameRef.current = requestAnimationFrame(animate)
    },
    [toScreen]
  )

  // ---- MOVE action handler ----
  const handleMoveToCell = useCallback(
    async (targetX: number, targetY: number) => {
      if (!sessionId || !lobbyPlayerId || !myPlayer) return
      if (myPlayer.gridX == null || myPlayer.gridY == null) return

      const path = findPath(
        { x: myPlayer.gridX, y: myPlayer.gridY },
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
      if (cost > movementRemaining) {
        toast.error(`Not enough movement (need ${cost}ft, have ${movementRemaining}ft)`)
        return
      }

      try {
        await submitActionMut({
          variables: {
            input: {
              sessionId,
              actorId: String(lobbyPlayerId),
              actionType: 'MOVE',
              targetX,
              targetY,
              params: JSON.stringify({ path }),
            },
          },
        })

        socket.submitAction('MOVE', {
          targetX,
          targetY,
          path,
        })

        setMovementRemaining((prev) => Math.max(0, prev - cost))
        setSelectedAction(null)

        const fullPath = [{ x: myPlayer.gridX!, y: myPlayer.gridY! }, ...path]
        startMoveAnimation(
          String(lobbyPlayerId),
          fullPath,
          myPlayer.character?.class,
          myPlayer.playerName,
          myPlayer.hpCurrent ?? myPlayer.character?.hpCurrent,
          myPlayer.character?.hpMax,
          () => { refetch() }
        )
      } catch {
        toast.error('Move failed')
      }
    },
    [sessionId, lobbyPlayerId, myPlayer, activeDungeon, obstacles, movementRemaining, submitActionMut, socket, refetch, startMoveAnimation]
  )

  // ---- ATTACK action handler ----
  const handleAttackTarget = useCallback(
    async (targetId: string, targetX: number, targetY: number) => {
      if (!sessionId || !lobbyPlayerId) return

      try {
        const result = await submitActionMut({
          variables: {
            input: {
              sessionId,
              actorId: String(lobbyPlayerId),
              actionType: 'ATTACK',
              targetId,
              targetX,
              targetY,
            },
          },
        })

        const eventPayload = result.data?.submitPlayerAction?.payload
        let parsed: Record<string, unknown> = {}
        try {
          parsed = JSON.parse(eventPayload)
        } catch { /* empty */ }

        const attackRollData = parsed.attackRoll as AttackRollData | undefined
        const damageRollData = parsed.damageRoll as DamageRollData | null | undefined
        const attackerName = (parsed.attackerName as string) || myPlayer?.playerName || 'You'
        const targetName = (parsed.targetName as string) || 'Target'

        socket.submitAction('ATTACK', {
          targetId,
          targetX,
          targetY,
          params: {
            attackerName,
            targetName,
            attackRoll: attackRollData,
            damageRoll: damageRollData,
            isHit: attackRollData?.isHit,
            isCritical: attackRollData?.isCritical,
            damageTotal: damageRollData?.total,
            remainingHp: parsed.remainingHp,
          },
        })

        const enemyKilled = parsed.enemyKilled as boolean | undefined
        const xpAwarded = parsed.xpAwarded as number | undefined
        const levelUps = parsed.levelUps as
          | { playerId: number; characterName: string; newLevel: number; newHpMax: number }[]
          | undefined

        if (attackRollData) {
          showCombatOverlay(
            attackerName,
            targetName,
            attackRollData,
            damageRollData ?? null,
            () => {
              setActionUsed(true)
              setSelectedAction(null)
              if (enemyKilled) {
                toast.success(`${targetName} defeated! +${xpAwarded ?? 0} XP`)
              }
              if (levelUps && levelUps.length > 0) {
                const myLevelUp = levelUps.find((lu) => lu.playerId === lobbyPlayerId)
                if (myLevelUp) {
                  setLevelUpData({
                    characterName: myLevelUp.characterName,
                    newLevel: myLevelUp.newLevel,
                    newHpMax: myLevelUp.newHpMax,
                  })
                  setLevelUpVisible(true)
                }
              }
              refetch()
            }
          )
        } else {
          setActionUsed(true)
          setSelectedAction(null)
          if (enemyKilled) {
            toast.success(`${targetName} defeated! +${xpAwarded ?? 0} XP`)
          }
          await refetch()
        }
      } catch {
        toast.error('Attack failed')
      }
    },
    [sessionId, lobbyPlayerId, myPlayer, submitActionMut, socket, showCombatOverlay, refetch]
  )

  // Generic action handler for simple actions
  const handlePlayerAction = useCallback(
    async (actionType: string, params?: Record<string, unknown>) => {
      if (!sessionId || !lobbyPlayerId) return
      try {
        await submitActionMut({
          variables: {
            input: {
              sessionId,
              actorId: String(lobbyPlayerId),
              actionType,
              params: params ? JSON.stringify(params) : undefined,
            },
          },
        })
        if (['CAST_SPELL', 'DODGE', 'USE_ITEM'].includes(actionType)) {
          setActionUsed(true)
        }
        if (actionType === 'END_TURN') {
          setSelectedAction(null)
        }
        await refetch()
      } catch {
        toast.error('Action failed')
      }
    },
    [sessionId, lobbyPlayerId, submitActionMut, refetch]
  )

  const latestNarrative = socket.narratives[socket.narratives.length - 1]

  const turnNotifyVisible =
    socket.turnNotification?.playerId === String(lobbyPlayerId)

  const initiativeEntries = useMemo(
    () =>
      initiativeOrder.map((id, idx) => {
        const player = players.find((p) => String(p.id) === id)
        return {
          id,
          name: player?.playerName || id,
          initiative: player?.initiative ?? null,
          isActive: session?.currentTurnIndex === idx,
          isPlayer: true,
          hpCurrent: player?.hpCurrent ?? player?.character?.hpCurrent,
          hpMax: player?.character?.hpMax,
        }
      }),
    [initiativeOrder, players, session?.currentTurnIndex]
  )

  // Determine which cells to highlight and click behavior based on selected action
  const dungeonClickHandler = useMemo(() => {
    if (!isMyTurn || !selectedAction) return undefined

    if (selectedAction === 'MOVE') {
      return (x: number, y: number) => {
        handleMoveToCell(x, y)
      }
    }

    if (selectedAction === 'ATTACK') {
      return (x: number, y: number) => {
        const targetPlayer = players.find(
          (p) => p.gridX === x && p.gridY === y && p.id !== lobbyPlayerId
        )
        if (targetPlayer) {
          handleAttackTarget(String(targetPlayer.id), x, y)
          return
        }
        const sessionEnemies = session?.sessionEnemies || []
        const targetEnemy = sessionEnemies.find(
          (e: { gridX: number; gridY: number; isAlive: boolean }) =>
            e.gridX === x && e.gridY === y && e.isAlive
        )
        if (targetEnemy) {
          handleAttackTarget(`enemy-${targetEnemy.entityId}`, x, y)
          return
        }
        const dungeonEntities = activeDungeon?.entities || []
        const entityAtCell = dungeonEntities.find(
          (e: { x: number; y: number; type: string }) =>
            e.x === x && e.y === y && e.type === 'enemy'
        )
        if (entityAtCell) {
          handleAttackTarget(`enemy-${entityAtCell.entityId}`, x, y)
          return
        }
        toast('No target at that cell')
      }
    }

    return undefined
  }, [isMyTurn, selectedAction, handleMoveToCell, handleAttackTarget, players, lobbyPlayerId, session?.sessionEnemies, activeDungeon])

  const highlightedCells = useMemo(() => {
    if (!isMyTurn || !selectedAction || !myPlayer) return undefined
    if (myPlayer.gridX == null || myPlayer.gridY == null) return undefined
    const gw = activeDungeon?.width ?? 8
    const gh = activeDungeon?.height ?? 8

    if (selectedAction === 'MOVE') {
      const rangeCells = Math.floor(movementRemaining / 5)
      const cells = getReachableCells(
        { x: myPlayer.gridX, y: myPlayer.gridY },
        rangeCells,
        gw,
        gh,
        obstacles
      )
      return new Set(cells.map((c) => `${c.x},${c.y}`))
    }

    if (selectedAction === 'ATTACK') {
      const meleeRange = 1
      const cells = getReachableCells(
        { x: myPlayer.gridX, y: myPlayer.gridY },
        meleeRange,
        gw,
        gh,
        new Set<string>()
      )
      return new Set(cells.map((c) => `${c.x},${c.y}`))
    }

    return undefined
  }, [isMyTurn, selectedAction, myPlayer, activeDungeon, obstacles, movementRemaining])

  // ---- RENDER ----

  if (gameState === 'LOBBY' || !session) {
    return (
      <>
        <Metadata title={`Lobby ${sessionCode}`} description="Game lobby" />
        <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-2xl font-semibold text-slate-900">
              Lobby {sessionCode}
            </h1>
            <Link to={routes.playerDashboard()}>
              <Button variant="ghost" size="sm">
                &larr; Dashboard
              </Button>
            </Link>
          </div>

          {!lobbyPlayerId && (
            <Card className="mb-6 p-4">
              <h2 className="text-lg font-semibold text-slate-900">
                Join Lobby
              </h2>
              <label
                htmlFor="player-name"
                className="mt-2 block text-sm font-medium text-slate-700"
              >
                Player name
              </label>
              <input
                id="player-name"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <Button
                className="mt-3"
                onClick={handleJoin}
                disabled={!playerName.trim()}
              >
                Join Lobby
              </Button>
            </Card>
          )}

          {showWizard && (
            <Card className="mb-6 p-4">
              <h2 className="mb-3 text-lg font-semibold text-slate-900">
                Create Character
              </h2>
              <CharacterCharacterWizard onSubmit={handleCharacterCreate} />
            </Card>
          )}

          {lobbyPlayerId && hasCharacter && (
            <Card className="mb-6 p-4">
              {myCharacter && (
                <p className="mb-3 text-sm text-slate-600">
                  Playing as <strong>{myCharacter.name}</strong> (
                  {myCharacter.race} {myCharacter.class})
                </p>
              )}
              <div className="flex gap-2">
                <Button onClick={() => handleReady(true)}>Ready</Button>
                <Button variant="secondary" onClick={() => handleReady(false)}>
                  Not Ready
                </Button>
              </div>
            </Card>
          )}

          <Card className="mb-6 p-4">
            <h3 className="mb-3 text-lg font-semibold text-slate-900">
              Players
            </h3>
            <ul className="space-y-2">
              {players.map(
                (player: {
                  id: number
                  playerName: string
                  ready: boolean
                  character?: { name: string }
                }) => (
                  <li
                    key={player.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2"
                  >
                    <span className="font-medium text-slate-900">
                      {player.playerName}
                      {player.character && (
                        <span className="ml-2 text-sm text-slate-500">
                          ({player.character.name})
                        </span>
                      )}
                    </span>
                    <span
                      className={`text-sm ${
                        player.ready ? 'text-green-600' : 'text-slate-500'
                      }`}
                    >
                      {player.ready ? 'Ready' : 'Not ready'}
                    </span>
                  </li>
                )
              )}
            </ul>
          </Card>
        </main>
      </>
    )
  }

  // ---- IN-GAME VIEW ----
  return (
    <>
      <Metadata title={`Game - ${sessionCode}`} description="Live game" />

      <NarrativeOverlay
        text={latestNarrative?.text || ''}
        senderName={latestNarrative?.senderName || 'DM'}
        visible={narrativeVisible && gameState === 'NARRATIVE'}
        onAcknowledge={() => setNarrativeVisible(false)}
      />

      <TurnNotification
        message={socket.turnNotification?.message || "It's your turn!"}
        playerName={myPlayer?.playerName || ''}
        visible={turnNotifyVisible}
        onDismiss={() => socket.setTurnNotification(null)}
      />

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

      {levelUpVisible && levelUpData && (
        <LevelUpPopup
          visible={levelUpVisible}
          characterName={levelUpData.characterName}
          newLevel={levelUpData.newLevel}
          newHpMax={levelUpData.newHpMax}
          onDismiss={() => {
            setLevelUpVisible(false)
            setLevelUpData(null)
          }}
        />
      )}

      <div className="flex h-screen flex-col bg-slate-950">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-bold text-slate-200">
              {sessionCode}
            </h2>
            <span className="rounded-full bg-amber-900/40 px-2 py-0.5 text-xs font-medium text-amber-300">
              {gameState}
            </span>
            {session?.roundNumber > 0 && (
              <span className="text-xs text-slate-500">
                Round {session.roundNumber}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${socket.connected ? 'bg-green-500' : 'bg-red-500'}`}
            />
            <span className="text-xs text-slate-400">
              {myPlayer?.playerName}
            </span>
          </div>
        </div>

        {/* Initiative tracker */}
        {initiativeEntries.length > 0 && (
          <div className="border-b border-slate-800 px-4 py-2">
            <InitiativeTracker
              entries={initiativeEntries}
              currentTurnIndex={session?.currentTurnIndex ?? 0}
            />
          </div>
        )}

        {/* Main game area */}
        <div className="flex min-h-0 flex-1">
          {/* Game canvas */}
          <div className="flex flex-1 items-center justify-center">
            {gameState === 'POSITION_SELECT' ? (
              <div className="flex flex-col items-center gap-4">
                <h2 className="text-lg font-bold text-amber-400">
                  Select Starting Position
                </h2>
                <p className="text-sm text-slate-400">
                  Click a cell on the grid to place your character
                </p>
                <div className="grid grid-cols-8 gap-0.5">
                  {Array.from({ length: 64 }).map((_, i) => {
                    const x = i % 8
                    const y = Math.floor(i / 8)
                    const isOccupied = players.some(
                      (p) => p.gridX === x && p.gridY === y
                    )
                    const isMyPos =
                      myPlayer?.gridX === x && myPlayer?.gridY === y
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => !isOccupied && handlePositionSelect(x, y)}
                        className={`h-10 w-10 rounded border text-xs transition-all ${
                          isMyPos
                            ? 'border-amber-500 bg-amber-600 text-white'
                            : isOccupied
                              ? 'border-blue-500/40 bg-blue-900/30 text-blue-300'
                              : 'border-slate-700 bg-slate-800 text-slate-600 hover:border-amber-500/50 hover:bg-slate-700'
                        }`}
                      >
                        {isMyPos
                          ? 'You'
                          : isOccupied
                            ? players.find(
                                (p) => p.gridX === x && p.gridY === y
                              )?.playerName?.[0]
                            : ''}
                      </button>
                    )
                  })}
                </div>
                {myPlayer?.gridX != null && (
                  <p className="text-sm text-green-400">
                    Position confirmed: ({myPlayer.gridX}, {myPlayer.gridY})
                  </p>
                )}
              </div>
            ) : activeDungeon ? (
              <IsometricDungeonView
                dungeon={activeDungeon}
                playerTokens={playerTokens}
                activePlayerId={session?.activeActorId}
                className="h-full w-full"
                onCellClick={dungeonClickHandler}
                highlightMode={
                  selectedAction === 'MOVE'
                    ? 'movement'
                    : selectedAction === 'ATTACK'
                      ? 'attack'
                      : undefined
                }
                highlightedCells={highlightedCells}
                animatingTokens={animatingTokens}
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-center">
                <p className="text-sm text-slate-500">
                  Waiting for dungeon to load...
                </p>
                <p className="text-[10px] text-slate-600">
                  The DM will start the game soon
                </p>
              </div>
            )}
          </div>

          {/* Right sidebar - HUD + Actions */}
          <div className="flex w-80 flex-col gap-2 border-l border-slate-800 p-3">
            {/* Player HUD */}
            {myCharacter && (
              <PlayerHUD
                name={myCharacter.name}
                race={myCharacter.race}
                className={myCharacter.class}
                level={myCharacter.level}
                hpCurrent={myPlayer?.hpCurrent ?? myCharacter.hpCurrent}
                hpMax={myCharacter.hpMax}
                ac={myCharacter.ac}
                conditions={
                  myPlayer?.conditions
                    ? JSON.parse(myPlayer.conditions)
                    : []
                }
                actionUsed={actionUsed}
                bonusActionUsed={bonusActionUsed}
                movementRemaining={movementRemaining}
                movementMax={30}
              />
            )}

            {/* Action Panel */}
            {gameState === 'PLAYER_TURN' && (
              <ActionPanel
                isMyTurn={isMyTurn}
                activePlayerName={
                  players.find(
                    (p) => String(p.id) === session?.activeActorId
                  )?.playerName
                }
                actionUsed={actionUsed}
                bonusActionUsed={bonusActionUsed}
                movementRemaining={movementRemaining}
                selectedAction={selectedAction}
                onMove={() => {
                  setSelectedAction(selectedAction === 'MOVE' ? null : 'MOVE')
                  if (selectedAction !== 'MOVE') {
                    toast('Click a cell to move')
                  }
                }}
                onAttack={() => {
                  setSelectedAction(selectedAction === 'ATTACK' ? null : 'ATTACK')
                  if (selectedAction !== 'ATTACK') {
                    toast('Click an enemy to attack')
                  }
                }}
                onCastSpell={() => {
                  setSelectedAction('CAST_SPELL')
                  toast('Select a spell target')
                }}
                onDash={() => {
                  handlePlayerAction('DASH')
                  setMovementRemaining((prev) => prev + 30)
                }}
                onDodge={() => handlePlayerAction('DODGE')}
                onUseItem={() => {
                  setSelectedAction('USE_ITEM')
                  toast('Select an item')
                }}
                onTalk={() => toast('Type in chat')}
                onEndTurn={() =>
                  handlePlayerAction('END_TURN').then(() =>
                    toast('Turn ended')
                  )
                }
              />
            )}

            {/* Selected action indicator */}
            {selectedAction && isMyTurn && (
              <div className="rounded-lg border border-amber-700/50 bg-amber-900/20 px-3 py-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-amber-300">
                    {selectedAction === 'MOVE'
                      ? `Select cell to move (${movementRemaining}ft left)`
                      : selectedAction === 'ATTACK'
                        ? 'Select an enemy to attack'
                        : `${selectedAction}: Select target`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedAction(null)}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Party list */}
            <div className="rounded-lg border border-slate-700 bg-slate-900/95 p-3 backdrop-blur">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Party
              </h4>
              <ul className="space-y-1.5">
                {players
                  .filter((p) => p.ready)
                  .map((player) => {
                    const hp =
                      player.hpCurrent ?? player.character?.hpCurrent
                    const hpMax = player.character?.hpMax
                    const isActive =
                      session?.activeActorId === String(player.id)
                    return (
                      <li
                        key={player.id}
                        className={`rounded px-2 py-1 ${
                          isActive ? 'bg-amber-900/20' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-xs font-medium ${
                              isActive ? 'text-amber-300' : 'text-slate-300'
                            }`}
                          >
                            {player.playerName}
                          </span>
                          {hp != null && hpMax != null && (
                            <span className="text-xs text-slate-500">
                              {hp}/{hpMax}
                            </span>
                          )}
                        </div>
                        {hpMax != null && (
                          <div className="mt-0.5 h-1 rounded-full bg-slate-700">
                            <div
                              className="h-full rounded-full bg-green-500 transition-all"
                              style={{
                                width: `${Math.max(0, ((hp ?? 0) / hpMax) * 100)}%`,
                              }}
                            />
                          </div>
                        )}
                      </li>
                    )
                  })}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom: Game log */}
        <div className="h-32 border-t border-slate-800 bg-slate-900">
          <div className="h-full overflow-y-auto p-3">
            <div className="space-y-0.5">
              {socket.narratives.map((n, i) => (
                <p key={`n-${i}`} className="text-xs text-amber-400">
                  <span className="font-semibold">[DM]</span> {n.text}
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
                  className={`text-xs ${
                    roll.isCritical
                      ? 'font-bold text-yellow-400'
                      : roll.isNat1
                        ? 'text-red-400'
                        : 'text-blue-400'
                  }`}
                >
                  {roll.rollerName} rolled {roll.diceType}: {roll.total}
                  {roll.isCritical ? ' CRITICAL!' : ''}
                </p>
              ))}
              {socket.combatResults.map((cr, i) => (
                <p
                  key={`cr-${i}`}
                  className={`text-xs ${cr.hit ? 'text-red-400' : 'text-slate-500'}`}
                >
                  {cr.attackerName} attacks {cr.targetName}:{' '}
                  {cr.hit ? `Hit! ${cr.damage} damage` : 'Miss!'}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default PlayerLobbyPage
