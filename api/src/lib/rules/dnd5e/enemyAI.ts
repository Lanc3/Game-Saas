import type { CombatantState } from 'src/lib/rules/dnd5e/combatEngine'

export type AIProfile = 'aggressive' | 'skirmisher' | 'ranged' | 'defensive'

export interface AIDecision {
  actionType: 'ATTACK' | 'MOVE' | 'DODGE' | 'DASH'
  targetId?: string
  targetX?: number
  targetY?: number
  reasoning: string
}

function manhattanDistance(
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  return Math.abs(ax - bx) + Math.abs(ay - by)
}

export function decideEnemyAction(
  enemy: CombatantState & { gridX: number; gridY: number },
  players: (CombatantState & { gridX: number; gridY: number })[],
  profile: AIProfile
): AIDecision {
  const alivePlayers = players.filter((p) => p.isAlive)
  if (alivePlayers.length === 0) {
    return { actionType: 'DODGE', reasoning: 'No alive targets' }
  }

  const byDistance = alivePlayers
    .map((p) => ({
      ...p,
      dist: manhattanDistance(enemy.gridX, enemy.gridY, p.gridX, p.gridY),
    }))
    .sort((a, b) => a.dist - b.dist)

  const nearest = byDistance[0]
  const weakest = [...alivePlayers].sort(
    (a, b) => a.hpCurrent - b.hpCurrent
  )[0]

  switch (profile) {
    case 'aggressive': {
      if (nearest.dist <= 1) {
        return {
          actionType: 'ATTACK',
          targetId: nearest.id,
          reasoning: `Melee attack nearest target: ${nearest.name}`,
        }
      }
      return {
        actionType: 'MOVE',
        targetX: nearest.gridX,
        targetY: nearest.gridY,
        reasoning: `Move toward nearest target: ${nearest.name}`,
      }
    }

    case 'skirmisher': {
      if (nearest.dist <= 1) {
        return {
          actionType: 'ATTACK',
          targetId: weakest.id,
          reasoning: `Attack weakest: ${weakest.name}`,
        }
      }
      if (nearest.dist <= 3) {
        return {
          actionType: 'ATTACK',
          targetId: nearest.id,
          reasoning: `Ranged attack: ${nearest.name}`,
        }
      }
      return {
        actionType: 'MOVE',
        targetX: nearest.gridX,
        targetY: nearest.gridY,
        reasoning: `Close distance to ${nearest.name}`,
      }
    }

    case 'ranged': {
      if (nearest.dist <= 1) {
        return {
          actionType: 'DASH',
          targetX: enemy.gridX + (enemy.gridX > nearest.gridX ? 2 : -2),
          targetY: enemy.gridY + (enemy.gridY > nearest.gridY ? 2 : -2),
          reasoning: 'Disengage from melee',
        }
      }
      if (nearest.dist <= 6) {
        return {
          actionType: 'ATTACK',
          targetId: weakest.id,
          reasoning: `Ranged attack weakest: ${weakest.name}`,
        }
      }
      return {
        actionType: 'MOVE',
        targetX: nearest.gridX,
        targetY: nearest.gridY,
        reasoning: `Move into range of ${nearest.name}`,
      }
    }

    case 'defensive': {
      if (enemy.hpCurrent < enemy.hpMax * 0.3) {
        return {
          actionType: 'DODGE',
          reasoning: 'Low HP, taking defensive stance',
        }
      }
      if (nearest.dist <= 1) {
        return {
          actionType: 'ATTACK',
          targetId: nearest.id,
          reasoning: `Counter-attack: ${nearest.name}`,
        }
      }
      return {
        actionType: 'DODGE',
        reasoning: 'Holding position defensively',
      }
    }

    default:
      return {
        actionType: 'ATTACK',
        targetId: nearest.id,
        reasoning: 'Default: attack nearest',
      }
  }
}
