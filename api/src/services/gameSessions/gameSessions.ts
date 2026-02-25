import type {
  QueryResolvers,
  MutationResolvers,
  GameSessionRelationResolvers,
} from 'types/graphql'

import { db } from 'src/lib/db'
import { appendGameEvent, listSessionEvents } from 'src/lib/events/eventStore'
import {
  resolveAttackRoll,
  resolveWeaponDamage,
  applyHpChange,
} from 'src/lib/rules/dnd5e/combatResolver'
import {
  abilityModifier,
  proficiencyBonusForLevel,
  calculateDerivedStats,
  type AbilityScores,
} from 'src/lib/rules/dnd5e/characterRules'
import { consumeDiceLimit } from 'src/lib/security/rateLimit'
import { buildReplay } from 'src/services/replay/replay'
import { rollDie } from 'src/lib/dice/secureDice'
import {
  transitionState,
  type SessionState,
  type TurnAction,
} from 'src/lib/gameSession/turnStateMachine'
import {
  xpForChallengeRating,
  checkLevelUp,
} from 'src/lib/rules/dnd5e/xpRewards'

function parseDamageDice(dice: string): { count: number; sides: number } {
  const match = dice.match(/(\d+)d(\d+)/)
  if (!match) return { count: 1, sides: 6 }
  return { count: parseInt(match[1]), sides: parseInt(match[2]) }
}

const WEAPON_DEFAULTS: Record<string, { diceCount: number; diceSides: number }> = {
  fighter: { diceCount: 1, diceSides: 10 },
  paladin: { diceCount: 1, diceSides: 10 },
  barbarian: { diceCount: 1, diceSides: 12 },
  ranger: { diceCount: 1, diceSides: 8 },
  cleric: { diceCount: 1, diceSides: 8 },
  rogue: { diceCount: 1, diceSides: 6 },
  monk: { diceCount: 1, diceSides: 6 },
  bard: { diceCount: 1, diceSides: 8 },
  warlock: { diceCount: 1, diceSides: 8 },
  wizard: { diceCount: 1, diceSides: 4 },
  sorcerer: { diceCount: 1, diceSides: 6 },
  druid: { diceCount: 1, diceSides: 6 },
}

export const gameSessions: QueryResolvers['gameSessions'] = () => {
  return db.gameSession.findMany()
}

export const gameSession: QueryResolvers['gameSession'] = ({ id }) => {
  return db.gameSession.findUnique({
    where: { id },
  })
}

export const gameSessionBySessionId = ({ sessionId }: { sessionId: string }) => {
  return db.gameSession.findUnique({
    where: { sessionId },
  })
}

export const replaySession = async ({ sessionId }: { sessionId: string }) =>
  JSON.stringify(await buildReplay(sessionId))

export const createGameSession: MutationResolvers['createGameSession'] = ({
  input,
}) => {
  return db.gameSession.create({
    data: input,
  })
}

export const castMapVote = async ({
  input,
}: {
  input: { sessionId: string; voterId: string; locationKey: string }
}) => {
  const session = await db.gameSession.findUniqueOrThrow({
    where: { sessionId: input.sessionId },
  })
  return db.mapVote.upsert({
    where: {
      gameSessionId_roundNumber_voterId: {
        gameSessionId: session.id,
        roundNumber: session.roundNumber,
        voterId: input.voterId,
      },
    },
    update: {
      locationKey: input.locationKey,
    },
    create: {
      gameSessionId: session.id,
      roundNumber: session.roundNumber,
      voterId: input.voterId,
      locationKey: input.locationKey,
    },
  })
}

export const resolveMapVote = async ({ sessionId }: { sessionId: string }) => {
  const session = await db.gameSession.findUniqueOrThrow({
    where: { sessionId },
  })
  const votes = await db.mapVote.findMany({
    where: { gameSessionId: session.id, roundNumber: session.roundNumber },
  })
  if (!votes.length) {
    throw new Error('No votes cast for this round')
  }
  const counts = votes.reduce<Record<string, number>>((acc, vote) => {
    acc[vote.locationKey] = (acc[vote.locationKey] || 0) + 1
    return acc
  }, {})
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1])
  const topScore = sorted[0][1]
  const tied = sorted.filter(([_, value]) => value === topScore).map(([location]) => location)
  const winner = tied.length > 1 ? tied[rollDie(tied.length) - 1] : sorted[0][0]

  await db.gameSession.update({
    where: { id: session.id },
    data: {
      state: 'START_ROUND',
      phaseData: JSON.stringify({
        ...(session.phaseData ? JSON.parse(session.phaseData) : {}),
        selectedLocation: winner,
      }),
    },
  })

  return winner
}

export const requestAction = async ({
  input,
}: {
  input: { sessionId: string; actorId: string; actionType: string; params?: string }
}) => {
  await consumeDiceLimit(input.actorId)
  const session = await db.gameSession.findUniqueOrThrow({
    where: { sessionId: input.sessionId },
  })
  const existingEvents = await listSessionEvents(input.sessionId)
  const seq = existingEvents.length + 1

  const params = input.params ? JSON.parse(input.params) : {}
  let payload: Record<string, unknown> = { actionType: input.actionType, params }
  let rolls: Record<string, unknown> | undefined

  if (input.actionType === 'ATTACK') {
    const attack = resolveAttackRoll({
      attackBonus: Number(params.attackBonus ?? 0),
      targetAC: Number(params.targetAC ?? 10),
      hasAdvantage: Boolean(params.hasAdvantage),
      hasDisadvantage: Boolean(params.hasDisadvantage),
    })
    const damage = attack.isHit
      ? resolveWeaponDamage(
          Number(params.damageDiceCount ?? 1),
          Number(params.damageDiceSides ?? 8),
          Number(params.damageModifier ?? 0),
          attack.isCritical
        )
      : null
    payload = { ...payload, attack, damage }
    rolls = { d20: attack.d20.rolls, damage: damage?.rolls }
  }

  return appendGameEvent({
    gameSessionId: session.id,
    sessionId: session.sessionId,
    seq,
    type: input.actionType,
    actorId: input.actorId,
    payload,
    rolls,
    broadcasted: true,
  })
}

export const advancePhase = async ({
  input,
}: {
  input: { sessionId: string; action: string; data?: string }
}) => {
  const session = await db.gameSession.findUniqueOrThrow({
    where: { sessionId: input.sessionId },
    include: { lobby: { include: { players: true } } },
  })

  const currentState: SessionState = session.phaseData
    ? JSON.parse(session.phaseData)
    : {
        state: session.state,
        roundNumber: session.roundNumber,
        initiativeOrder: [],
        currentTurnIndex: 0,
        remainingLocations: [],
        partyAlive: true,
      }

  const actionData = input.data ? JSON.parse(input.data) : {}
  let transitionData: {
    activeDungeonKey?: string
    initiativeOrder?: string[]
    nextActorId?: string
  } = {}

  if (input.action === 'INITIATIVE_SET') {
    const players = session.lobby.players.filter((p) => p.ready && p.characterId)
    const rolls: { id: string; name: string; roll: number }[] = []
    for (const player of players) {
      const roll = rollDie(20)
      rolls.push({ id: String(player.id), name: player.playerName, roll })
    }
    rolls.sort((a, b) => b.roll - a.roll)
    const order = rolls.map((r) => r.id)
    transitionData.initiativeOrder = order

    for (let i = 0; i < rolls.length; i++) {
      await db.lobbyPlayer.update({
        where: { id: Number(rolls[i].id) },
        data: { initiative: rolls[i].roll, turnOrder: i },
      })
    }
  }

  if (input.action === 'RESOLVE_DONE') {
    const readyPlayers = session.lobby.players.filter((p) => p.ready)
    for (const player of readyPlayers) {
      if (player.conditions) {
        await db.lobbyPlayer.update({
          where: { id: player.id },
          data: { conditions: null },
        })
      }
    }
  }

  if (input.action === 'MAP_CHOSEN') {
    transitionData.activeDungeonKey = actionData.locationKey
  }

  const newState = transitionState(
    currentState,
    input.action as TurnAction,
    transitionData
  )

  return db.gameSession.update({
    where: { id: session.id },
    data: {
      state: newState.state,
      roundNumber: newState.roundNumber,
      activeActorId: newState.activeActorId,
      currentTurnIndex: newState.currentTurnIndex,
      initiativeOrder: JSON.stringify(newState.initiativeOrder),
      phaseData: JSON.stringify(newState),
    },
  })
}

export const selectPosition = async ({
  input,
}: {
  input: { sessionId: string; lobbyPlayerId: number; gridX: number; gridY: number }
}) => {
  await db.gameSession.findUniqueOrThrow({
    where: { sessionId: input.sessionId },
  })
  return db.lobbyPlayer.update({
    where: { id: input.lobbyPlayerId },
    data: { gridX: input.gridX, gridY: input.gridY },
  })
}

export const submitPlayerAction = async ({
  input,
}: {
  input: {
    sessionId: string
    actorId: string
    actionType: string
    targetId?: string
    targetX?: number
    targetY?: number
    params?: string
  }
}) => {
  await consumeDiceLimit(input.actorId)
  const session = await db.gameSession.findUniqueOrThrow({
    where: { sessionId: input.sessionId },
  })
  const existingEvents = await listSessionEvents(input.sessionId)
  const seq = existingEvents.length + 1
  const params = input.params ? JSON.parse(input.params) : {}

  let payload: Record<string, unknown> = {
    actionType: input.actionType,
    actorId: input.actorId,
    targetId: input.targetId,
    targetX: input.targetX,
    targetY: input.targetY,
    params,
  }
  let rolls: Record<string, unknown> | undefined

  if (input.actionType === 'MOVE') {
    if (input.targetX != null && input.targetY != null) {
      await db.lobbyPlayer.update({
        where: { id: Number(input.actorId) },
        data: { gridX: input.targetX, gridY: input.targetY },
      })
    }
    payload.newX = input.targetX
    payload.newY = input.targetY
  }

  if (input.actionType === 'ATTACK') {
    const attacker = await db.lobbyPlayer.findUnique({
      where: { id: Number(input.actorId) },
      include: { character: true },
    })

    let attackBonus = Number(params.attackBonus ?? 0)
    let damageMod = Number(params.damageModifier ?? 0)
    let diceCount = Number(params.damageDiceCount ?? 1)
    let diceSides = Number(params.damageDiceSides ?? 8)
    let attackerName = 'Unknown'

    if (attacker?.character) {
      const char = attacker.character
      attackerName = char.name
      let abilityScores: Record<string, number> = {}
      try {
        abilityScores = JSON.parse(char.abilityScores)
      } catch { /* empty */ }
      const strMod = abilityModifier(abilityScores.STR ?? 10)
      const dexMod = abilityModifier(abilityScores.DEX ?? 10)
      const attackMod = Math.max(strMod, dexMod)
      const profBonus = proficiencyBonusForLevel(char.level)
      attackBonus = attackMod + profBonus
      damageMod = attackMod
      const weapon = WEAPON_DEFAULTS[char.class.toLowerCase()] ?? { diceCount: 1, diceSides: 8 }
      diceCount = weapon.diceCount
      diceSides = weapon.diceSides
    } else if (attacker) {
      attackerName = attacker.playerName
    }

    let targetAC = Number(params.targetAC ?? 10)
    let targetName = 'Target'
    let targetHpMax = 10
    const isEnemyTarget = input.targetId?.startsWith('enemy-')

    if (input.targetId && isEnemyTarget) {
      const enemyEntityId = input.targetId.replace('enemy-', '')
      const enemy = await db.sessionEnemy.findFirst({
        where: { gameSessionId: session.id, entityId: enemyEntityId, isAlive: true },
      })
      if (enemy) {
        targetAC = enemy.ac
        targetName = enemy.name
        targetHpMax = enemy.hpMax
      }
    } else if (input.targetId) {
      const targetPlayer = await db.lobbyPlayer.findUnique({
        where: { id: Number(input.targetId) },
        include: { character: true },
      })
      if (targetPlayer) {
        targetAC = targetPlayer.character?.ac ?? targetAC
        targetName = targetPlayer.character?.name ?? targetPlayer.playerName
        targetHpMax = targetPlayer.character?.hpMax ?? 10
      }
    }

    const attack = resolveAttackRoll({
      attackBonus,
      targetAC,
      hasAdvantage: Boolean(params.hasAdvantage),
      hasDisadvantage: Boolean(params.hasDisadvantage),
    })
    const damage = attack.isHit
      ? resolveWeaponDamage(diceCount, diceSides, damageMod, attack.isCritical)
      : null

    let remainingHp: number | undefined
    let enemyKilled = false
    let xpAwarded = 0
    let levelUps: { playerId: number; characterId: number; characterName: string; newLevel: number; newHpMax: number }[] = []

    if (attack.isHit && damage && input.targetId) {
      if (isEnemyTarget) {
        const enemyEntityId = input.targetId.replace('enemy-', '')
        const enemy = await db.sessionEnemy.findFirst({
          where: { gameSessionId: session.id, entityId: enemyEntityId, isAlive: true },
        })
        if (enemy) {
          const newHp = applyHpChange(enemy.hpCurrent, -damage.total, enemy.hpMax)
          enemyKilled = newHp <= 0
          await db.sessionEnemy.update({
            where: { id: enemy.id },
            data: { hpCurrent: newHp, isAlive: !enemyKilled },
          })
          remainingHp = newHp

          if (enemyKilled) {
            const totalXp = xpForChallengeRating(enemy.challengeRating)
            const alivePlayers = await db.lobbyPlayer.findMany({
              where: {
                lobbyId: session.lobbyId,
                ready: true,
                hpCurrent: { gt: 0 },
                characterId: { not: null },
              },
              include: { character: true },
            })
            const partySize = Math.max(1, alivePlayers.length)
            const xpEach = Math.floor(totalXp / partySize)
            xpAwarded = xpEach

            for (const lp of alivePlayers) {
              if (!lp.character) continue
              const newXp = lp.character.xp + xpEach
              const levelResult = checkLevelUp(newXp, lp.character.level)
              const updateData: { xp: number; level?: number; hpMax?: number } = { xp: newXp }
              if (levelResult.shouldLevelUp) {
                let scores: AbilityScores = { STR: 10, DEX: 10, CON: 10, INT: 10, WIS: 10, CHA: 10 }
                try { scores = JSON.parse(lp.character.abilityScores) as AbilityScores } catch { /* empty */ }
                const derived = calculateDerivedStats({
                  className: lp.character.class,
                  level: levelResult.newLevel,
                  abilityScores: scores,
                })
                updateData.level = levelResult.newLevel
                updateData.hpMax = derived.hpMax
                levelUps.push({
                  playerId: lp.id,
                  characterId: lp.character.id,
                  characterName: lp.character.name,
                  newLevel: levelResult.newLevel,
                  newHpMax: derived.hpMax,
                })
              }
              await db.character.update({ where: { id: lp.character.id }, data: updateData })
            }
          }
        }
      } else {
        const target = await db.lobbyPlayer.findUnique({
          where: { id: Number(input.targetId) },
        })
        if (target && target.hpCurrent != null) {
          const newHp = applyHpChange(target.hpCurrent, -damage.total, targetHpMax)
          await db.lobbyPlayer.update({
            where: { id: Number(input.targetId) },
            data: { hpCurrent: newHp },
          })
          remainingHp = newHp
        }
      }
    }

    payload = {
      ...payload,
      attack,
      damage,
      attackRoll: {
        d20: attack.d20.result,
        modifier: attackBonus,
        total: attack.total,
        targetAC,
        isHit: attack.isHit,
        isCritical: attack.isCritical,
      },
      damageRoll: damage
        ? {
            dice: `${attack.isCritical ? diceCount * 2 : diceCount}d${diceSides}`,
            rolls: damage.rolls,
            modifier: damageMod,
            total: damage.total,
          }
        : null,
      attackerName,
      targetName,
      remainingHp,
      isEnemyTarget,
      enemyKilled,
      xpAwarded,
      levelUps: levelUps.length > 0 ? levelUps : undefined,
    }
    rolls = { d20: attack.d20.rolls, damage: damage?.rolls }
  }

  if (input.actionType === 'DODGE') {
    const player = await db.lobbyPlayer.findUnique({
      where: { id: Number(input.actorId) },
    })
    if (player) {
      const existing = player.conditions ? JSON.parse(player.conditions) : []
      existing.push('dodging')
      await db.lobbyPlayer.update({
        where: { id: Number(input.actorId) },
        data: { conditions: JSON.stringify(existing) },
      })
    }
  }

  if (input.actionType === 'DASH') {
    payload.doubleMovement = true
  }

  if (input.actionType === 'END_TURN') {
    const currentState: SessionState = session.phaseData
      ? JSON.parse(session.phaseData)
      : {
          state: session.state,
          roundNumber: session.roundNumber,
          initiativeOrder: [],
          currentTurnIndex: 0,
          remainingLocations: [],
          partyAlive: true,
        }

    const newState = transitionState(
      currentState,
      'NEXT_PLAYER_TURN' as TurnAction,
      {}
    )

    await db.gameSession.update({
      where: { id: session.id },
      data: {
        state: newState.state,
        roundNumber: newState.roundNumber,
        activeActorId: newState.activeActorId,
        currentTurnIndex: newState.currentTurnIndex,
        initiativeOrder: JSON.stringify(newState.initiativeOrder),
        phaseData: JSON.stringify(newState),
      },
    })
  }

  return appendGameEvent({
    gameSessionId: session.id,
    sessionId: session.sessionId,
    seq,
    type: input.actionType,
    actorId: input.actorId,
    payload,
    rolls,
    broadcasted: true,
  })
}

export const submitEnemyAction = async ({
  input,
}: {
  input: {
    sessionId: string
    enemyEntityId: string
    actionType: string
    targetId?: string | null
    targetX?: number | null
    targetY?: number | null
  }
}) => {
  const session = await db.gameSession.findUniqueOrThrow({
    where: { sessionId: input.sessionId },
  })
  const existingEvents = await listSessionEvents(input.sessionId)
  const seq = existingEvents.length + 1

  const enemy = await db.sessionEnemy.findFirst({
    where: { gameSessionId: session.id, entityId: input.enemyEntityId, isAlive: true },
  })
  if (!enemy) throw new Error('Enemy not found or already dead')

  let payload: Record<string, unknown> = {
    actionType: input.actionType,
    actorId: `enemy-${enemy.entityId}`,
    targetId: input.targetId,
    isEnemyAttacker: true,
  }
  let rolls: Record<string, unknown> | undefined

  if (input.actionType === 'MOVE') {
    if (input.targetX != null && input.targetY != null) {
      await db.sessionEnemy.update({
        where: { id: enemy.id },
        data: { gridX: input.targetX, gridY: input.targetY },
      })
    }
    payload.newX = input.targetX
    payload.newY = input.targetY
    payload.oldX = enemy.gridX
    payload.oldY = enemy.gridY
    payload.enemyName = enemy.name
  } else if (input.actionType === 'DODGE') {
    await db.sessionEnemy.update({
      where: { id: enemy.id },
      data: { conditions: JSON.stringify(['Dodge']) },
    })
    payload.enemyName = enemy.name
    payload.condition = 'Dodge'
  } else if (input.actionType === 'ATTACK') {
    if (!input.targetId) throw new Error('targetId required for ATTACK')
    const targetPlayer = await db.lobbyPlayer.findUnique({
      where: { id: Number(input.targetId) },
      include: { character: true },
    })
    if (!targetPlayer) throw new Error('Target player not found')

    const targetAC = targetPlayer.character?.ac ?? 10
    const targetName = targetPlayer.character?.name ?? targetPlayer.playerName
    const targetHpMax = targetPlayer.character?.hpMax ?? 10

    const attack = resolveAttackRoll({
      attackBonus: enemy.attackBonus,
      targetAC,
    })

    const dmgDice = parseDamageDice(enemy.damageDice)
    const damage = attack.isHit
      ? resolveWeaponDamage(dmgDice.count, dmgDice.sides, enemy.damageBonus, attack.isCritical)
      : null

    let remainingHp: number | undefined
    if (attack.isHit && damage && targetPlayer.hpCurrent != null) {
      const newHp = applyHpChange(targetPlayer.hpCurrent, -damage.total, targetHpMax)
      await db.lobbyPlayer.update({
        where: { id: targetPlayer.id },
        data: { hpCurrent: newHp },
      })
      remainingHp = newHp
    }

    payload = {
      ...payload,
      attackRoll: {
        d20: attack.d20.result,
        modifier: enemy.attackBonus,
        total: attack.total,
        targetAC,
        isHit: attack.isHit,
        isCritical: attack.isCritical,
      },
      damageRoll: damage
        ? {
            dice: `${attack.isCritical ? dmgDice.count * 2 : dmgDice.count}d${dmgDice.sides}`,
            rolls: damage.rolls,
            modifier: enemy.damageBonus,
            total: damage.total,
          }
        : null,
      attackerName: enemy.name,
      targetName,
      remainingHp,
    }
    rolls = { d20: attack.d20.rolls, damage: damage?.rolls }
  }

  return appendGameEvent({
    gameSessionId: session.id,
    sessionId: session.sessionId,
    seq,
    type: `ENEMY_${input.actionType}`,
    actorId: `enemy-${enemy.entityId}`,
    payload,
    rolls,
    broadcasted: true,
  })
}

export const updateGameSession: MutationResolvers['updateGameSession'] = ({
  id,
  input,
}) => {
  return db.gameSession.update({
    data: input,
    where: { id },
  })
}

export const deleteGameSession: MutationResolvers['deleteGameSession'] = ({
  id,
}) => {
  return db.gameSession.delete({
    where: { id },
  })
}

export const GameSession: GameSessionRelationResolvers = {
  lobby: (_obj, { root }) => {
    return db.gameSession.findUnique({ where: { id: root?.id } }).lobby()
  },
  campaign: (_obj, { root }) => {
    return db.gameSession.findUnique({ where: { id: root?.id } }).campaign()
  },
  events: (_obj, { root }) => {
    return db.gameSession.findUnique({ where: { id: root?.id } }).events()
  },
  votes: (_obj, { root }) => {
    return db.gameSession.findUnique({ where: { id: root?.id } }).votes()
  },
  chatMessages: (_obj, { root }) => {
    return db.gameSession
      .findUnique({ where: { id: root?.id } })
      .chatMessages()
  },
  sessionEnemies: (_obj, { root }) => {
    return db.gameSession
      .findUnique({ where: { id: root?.id } })
      .sessionEnemies()
  },
}
