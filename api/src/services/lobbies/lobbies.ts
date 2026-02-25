import type {
  QueryResolvers,
  MutationResolvers,
  LobbyRelationResolvers,
} from 'types/graphql'

import { db } from 'src/lib/db'
import { assertAdminRole } from 'src/lib/security/actionGuards'
import QRCode from 'qrcode'
import { startCampaignState, transitionState } from 'src/lib/gameSession/turnStateMachine'
import { makeId } from 'src/lib/id'
import { statsForChallengeRating } from 'src/lib/rules/dnd5e/xpRewards'

export const lobbies: QueryResolvers['lobbies'] = () => {
  return db.lobby.findMany()
}

export const lobby: QueryResolvers['lobby'] = ({ id }) => {
  return db.lobby.findUnique({
    where: { id },
  })
}

export const lobbyByCode = ({ sessionCode }: { sessionCode: string }) =>
  db.lobby.findUnique({ where: { sessionCode } })

export const createLobby: MutationResolvers['createLobby'] = ({ input }) => {
  return db.lobby.create({
    data: input,
  })
}

export const createCampaignLobby = async ({
  input,
}: {
  input: { campaignId: number; minPlayers?: number; maxPlayers?: number }
}) => {
  assertAdminRole(context.currentUser?.roles)
  const sessionCode = makeId(8).toUpperCase()
  const qrUrl = await QRCode.toDataURL(`${process.env.WEB_BASE_URL || 'http://localhost:8910'}/play/${sessionCode}`)
  return db.lobby.create({
    data: {
      sessionCode,
      qrUrl,
      campaignId: input.campaignId,
      createdByUserId: context.currentUser?.id,
      state: 'LOBBY',
      currentPhase: 'LOBBY',
      minPlayers: input.minPlayers ?? 1,
      maxPlayers: input.maxPlayers ?? 6,
    },
  })
}

export const joinLobby = async ({
  input,
}: {
  input: {
    sessionCode: string
    playerName: string
    userId?: number
    characterId?: number
  }
}) => {
  const lobbyRecord = await db.lobby.findUniqueOrThrow({
    where: { sessionCode: input.sessionCode },
  })
  return db.lobbyPlayer.upsert({
    where: {
      lobbyId_playerName: { lobbyId: lobbyRecord.id, playerName: input.playerName },
    },
    update: {
      userId: input.userId,
      characterId: input.characterId ?? undefined,
    },
    create: {
      lobbyId: lobbyRecord.id,
      userId: input.userId,
      playerName: input.playerName,
      characterId: input.characterId ?? undefined,
      ready: false,
    },
  })
}

export const setLobbyReady = ({
  lobbyPlayerId,
  ready,
}: {
  lobbyPlayerId: number
  ready: boolean
}) =>
  db.lobbyPlayer.update({
    where: { id: lobbyPlayerId },
    data: { ready },
  })

export const startLobbyGame = async ({
  lobbyId,
  force,
}: {
  lobbyId: number
  force?: boolean
}) => {
  assertAdminRole(context.currentUser?.roles)
  const lobbyRecord = await db.lobby.findUniqueOrThrow({
    where: { id: lobbyId },
    include: {
      players: true,
      campaign: {
        include: {
          dungeons: { include: { entities: true } },
          locations: true,
        },
      },
    },
  })
  const readyPlayers = lobbyRecord.players.filter((player) => player.ready)
  if (!force && readyPlayers.length < lobbyRecord.minPlayers) {
    throw new Error(
      `Need at least ${lobbyRecord.minPlayers} ready player(s) — currently ${readyPlayers.length} ready`
    )
  }

  const campaignJson = JSON.parse(lobbyRecord.campaign.canonicalJson)
  const locationKeys = (campaignJson.locations || [])
    .map((location: { key: string }) => location.key)
    .filter((key: string) => key !== 'tavern')

  const firstDungeon = lobbyRecord.campaign.dungeons[0]
  const firstDungeonKey = firstDungeon?.key || locationKeys[0]

  const initialState = startCampaignState(locationKeys, firstDungeonKey)
  const gameState = transitionState(initialState, 'GAME_START', {
    activeDungeonKey: firstDungeonKey,
  })

  const sessionId = makeId(12)
  const session = await db.gameSession.create({
    data: {
      sessionId,
      lobbyId: lobbyRecord.id,
      campaignId: lobbyRecord.campaignId,
      state: gameState.state,
      roundNumber: gameState.roundNumber,
      activeDungeonId: firstDungeon?.id ?? null,
      phaseData: JSON.stringify(gameState),
    },
  })

  for (const player of readyPlayers) {
    if (player.characterId) {
      const char = await db.character.findUnique({ where: { id: player.characterId } })
      if (char) {
        await db.lobbyPlayer.update({
          where: { id: player.id },
          data: { hpCurrent: char.hpCurrent },
        })
      }
    }
  }

  const spawnedEntityIds = new Set<string>()

  for (const dungeon of lobbyRecord.campaign.dungeons) {
    const enemyEntities = dungeon.entities.filter((e) => e.type === 'enemy')
    for (const entity of enemyEntities) {
      let entityData: Record<string, unknown> = {}
      try {
        entityData = JSON.parse(entity.data)
      } catch { /* empty */ }
      const cr = String(entityData.challengeRating ?? entityData.cr ?? '1/4')
      const stats = statsForChallengeRating(cr)
      await db.sessionEnemy.create({
        data: {
          gameSessionId: session.id,
          dungeonEntityId: entity.id,
          entityId: entity.entityId,
          name: String(entityData.name ?? entityData.templateKey ?? 'Enemy'),
          hpCurrent: stats.hpMax,
          hpMax: stats.hpMax,
          ac: stats.ac,
          attackBonus: stats.attackBonus,
          damageDice: stats.damageDice,
          damageBonus: stats.damageBonus,
          aiProfile: String(entityData.aiProfile ?? 'aggressive'),
          gridX: entity.x,
          gridY: entity.y,
          challengeRating: cr,
        },
      })
      spawnedEntityIds.add(entity.entityId)
    }
  }

  const jsonDungeons = (campaignJson.dungeons || []) as {
    entities?: { id: string; type: string; x: number; y: number; data?: Record<string, unknown> }[]
  }[]
  for (const jDungeon of jsonDungeons) {
    const jEnemies = (jDungeon.entities || []).filter((e) => e.type === 'enemy')
    for (const je of jEnemies) {
      if (spawnedEntityIds.has(je.id)) continue
      const jeData = je.data || {}
      const cr = String(jeData.challengeRating ?? jeData.cr ?? '1/4')
      const stats = statsForChallengeRating(cr)
      await db.sessionEnemy.create({
        data: {
          gameSessionId: session.id,
          dungeonEntityId: 0,
          entityId: je.id,
          name: String(jeData.name ?? jeData.template ?? 'Enemy'),
          hpCurrent: stats.hpMax,
          hpMax: stats.hpMax,
          ac: stats.ac,
          attackBonus: stats.attackBonus,
          damageDice: stats.damageDice,
          damageBonus: stats.damageBonus,
          aiProfile: String(jeData.aiProfile ?? jeData.ai ?? 'aggressive'),
          gridX: je.x ?? 0,
          gridY: je.y ?? 0,
          challengeRating: cr,
        },
      })
      spawnedEntityIds.add(je.id)
    }
  }

  await db.lobby.update({
    where: { id: lobbyRecord.id },
    data: {
      state: 'ACTIVE',
      currentPhase: 'POSITION_SELECT',
      startedAt: new Date(),
    },
  })

  return session
}

export const updateLobby: MutationResolvers['updateLobby'] = ({
  id,
  input,
}) => {
  return db.lobby.update({
    data: input,
    where: { id },
  })
}

export const deleteLobby: MutationResolvers['deleteLobby'] = ({ id }) => {
  return db.lobby.delete({
    where: { id },
  })
}

export const Lobby: LobbyRelationResolvers = {
  campaign: (_obj, { root }) => {
    return db.lobby.findUnique({ where: { id: root?.id } }).campaign()
  },
  players: (_obj, { root }) => {
    return db.lobby.findUnique({ where: { id: root?.id } }).players()
  },
  sessions: (_obj, { root }) => {
    return db.lobby.findUnique({ where: { id: root?.id } }).sessions()
  },
}
