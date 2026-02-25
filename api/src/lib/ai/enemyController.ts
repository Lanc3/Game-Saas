export interface EnemyDecisionInput {
  enemyId: string
  hpPercent: number
  nearbyPlayerIds: string[]
  aiProfile: 'aggressive' | 'defensive' | 'skirmisher' | 'support' | 'ranged'
}

export const decideEnemyAction = (input: EnemyDecisionInput) => {
  if (!input.nearbyPlayerIds.length) {
    return { actionType: 'WAIT', params: {} }
  }

  const targetId = input.nearbyPlayerIds[0]
  if (input.aiProfile === 'defensive' && input.hpPercent < 30) {
    return { actionType: 'DISENGAGE', params: { targetId } }
  }
  if (input.aiProfile === 'support') {
    return { actionType: 'BUFF', params: { allyId: input.enemyId } }
  }
  if (input.aiProfile === 'ranged') {
    return { actionType: 'RANGED_ATTACK', params: { targetId } }
  }
  return { actionType: 'MELEE_ATTACK', params: { targetId } }
}
