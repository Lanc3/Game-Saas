export type ConditionName =
  | 'blinded'
  | 'charmed'
  | 'deafened'
  | 'frightened'
  | 'grappled'
  | 'incapacitated'
  | 'invisible'
  | 'paralyzed'
  | 'petrified'
  | 'poisoned'
  | 'prone'
  | 'restrained'
  | 'stunned'
  | 'unconscious'
  | 'dodging'
  | 'concentrating'

export interface ActiveCondition {
  name: ConditionName
  roundsRemaining: number | null
  source?: string
}

export const CONDITION_EFFECTS: Record<
  ConditionName,
  {
    attackDisadvantage: boolean
    attackAdvantage: boolean
    attackedWithAdvantage: boolean
    attackedWithDisadvantage: boolean
    savingThrowDisadvantage: string[]
    speedZero: boolean
    incapacitated: boolean
    autoFailStrDex: boolean
    description: string
  }
> = {
  blinded: {
    attackDisadvantage: true,
    attackAdvantage: false,
    attackedWithAdvantage: true,
    attackedWithDisadvantage: false,
    savingThrowDisadvantage: [],
    speedZero: false,
    incapacitated: false,
    autoFailStrDex: false,
    description: 'Cannot see. Attack rolls have disadvantage, attacks against have advantage.',
  },
  charmed: {
    attackDisadvantage: false,
    attackAdvantage: false,
    attackedWithAdvantage: false,
    attackedWithDisadvantage: false,
    savingThrowDisadvantage: [],
    speedZero: false,
    incapacitated: false,
    autoFailStrDex: false,
    description: 'Cannot attack the charmer. Charmer has advantage on social checks.',
  },
  deafened: {
    attackDisadvantage: false,
    attackAdvantage: false,
    attackedWithAdvantage: false,
    attackedWithDisadvantage: false,
    savingThrowDisadvantage: [],
    speedZero: false,
    incapacitated: false,
    autoFailStrDex: false,
    description: 'Cannot hear. Auto-fails checks requiring hearing.',
  },
  frightened: {
    attackDisadvantage: true,
    attackAdvantage: false,
    attackedWithAdvantage: false,
    attackedWithDisadvantage: false,
    savingThrowDisadvantage: [],
    speedZero: false,
    incapacitated: false,
    autoFailStrDex: false,
    description: 'Disadvantage on ability checks and attack rolls while source is in sight.',
  },
  grappled: {
    attackDisadvantage: false,
    attackAdvantage: false,
    attackedWithAdvantage: false,
    attackedWithDisadvantage: false,
    savingThrowDisadvantage: [],
    speedZero: true,
    incapacitated: false,
    autoFailStrDex: false,
    description: 'Speed is 0.',
  },
  incapacitated: {
    attackDisadvantage: false,
    attackAdvantage: false,
    attackedWithAdvantage: false,
    attackedWithDisadvantage: false,
    savingThrowDisadvantage: [],
    speedZero: false,
    incapacitated: true,
    autoFailStrDex: false,
    description: 'Cannot take actions or reactions.',
  },
  invisible: {
    attackDisadvantage: false,
    attackAdvantage: true,
    attackedWithAdvantage: false,
    attackedWithDisadvantage: true,
    savingThrowDisadvantage: [],
    speedZero: false,
    incapacitated: false,
    autoFailStrDex: false,
    description: 'Attack rolls have advantage. Attacks against have disadvantage.',
  },
  paralyzed: {
    attackDisadvantage: false,
    attackAdvantage: false,
    attackedWithAdvantage: true,
    attackedWithDisadvantage: false,
    savingThrowDisadvantage: ['STR', 'DEX'],
    speedZero: true,
    incapacitated: true,
    autoFailStrDex: true,
    description: 'Incapacitated, speed 0. Auto-fails STR/DEX saves. Attacks within 5ft are auto-crits.',
  },
  petrified: {
    attackDisadvantage: false,
    attackAdvantage: false,
    attackedWithAdvantage: true,
    attackedWithDisadvantage: false,
    savingThrowDisadvantage: ['STR', 'DEX'],
    speedZero: true,
    incapacitated: true,
    autoFailStrDex: true,
    description: 'Turned to stone. Incapacitated, speed 0. Resistance to all damage.',
  },
  poisoned: {
    attackDisadvantage: true,
    attackAdvantage: false,
    attackedWithAdvantage: false,
    attackedWithDisadvantage: false,
    savingThrowDisadvantage: [],
    speedZero: false,
    incapacitated: false,
    autoFailStrDex: false,
    description: 'Disadvantage on attack rolls and ability checks.',
  },
  prone: {
    attackDisadvantage: true,
    attackAdvantage: false,
    attackedWithAdvantage: false,
    attackedWithDisadvantage: false,
    savingThrowDisadvantage: [],
    speedZero: false,
    incapacitated: false,
    autoFailStrDex: false,
    description: 'Disadvantage on attacks. Melee attacks within 5ft have advantage, ranged have disadvantage.',
  },
  restrained: {
    attackDisadvantage: true,
    attackAdvantage: false,
    attackedWithAdvantage: true,
    attackedWithDisadvantage: false,
    savingThrowDisadvantage: ['DEX'],
    speedZero: true,
    incapacitated: false,
    autoFailStrDex: false,
    description: 'Speed 0. Attack disadvantage. DEX save disadvantage. Attacks against have advantage.',
  },
  stunned: {
    attackDisadvantage: false,
    attackAdvantage: false,
    attackedWithAdvantage: true,
    attackedWithDisadvantage: false,
    savingThrowDisadvantage: ['STR', 'DEX'],
    speedZero: false,
    incapacitated: true,
    autoFailStrDex: true,
    description: 'Incapacitated. Auto-fails STR/DEX saves. Attacks against have advantage.',
  },
  unconscious: {
    attackDisadvantage: false,
    attackAdvantage: false,
    attackedWithAdvantage: true,
    attackedWithDisadvantage: false,
    savingThrowDisadvantage: ['STR', 'DEX'],
    speedZero: true,
    incapacitated: true,
    autoFailStrDex: true,
    description: 'Incapacitated, drops items, falls prone. Auto-fails STR/DEX saves. Hits within 5ft are auto-crits.',
  },
  dodging: {
    attackDisadvantage: false,
    attackAdvantage: false,
    attackedWithAdvantage: false,
    attackedWithDisadvantage: true,
    savingThrowDisadvantage: [],
    speedZero: false,
    incapacitated: false,
    autoFailStrDex: false,
    description: 'Attacks against have disadvantage. Advantage on DEX saves.',
  },
  concentrating: {
    attackDisadvantage: false,
    attackAdvantage: false,
    attackedWithAdvantage: false,
    attackedWithDisadvantage: false,
    savingThrowDisadvantage: [],
    speedZero: false,
    incapacitated: false,
    autoFailStrDex: false,
    description: 'Maintaining concentration on a spell. Taking damage requires a CON save.',
  },
}

export function getAttackModifiers(conditions: ConditionName[]) {
  let hasAdvantage = false
  let hasDisadvantage = false

  for (const cond of conditions) {
    const effect = CONDITION_EFFECTS[cond]
    if (effect.attackAdvantage) hasAdvantage = true
    if (effect.attackDisadvantage) hasDisadvantage = true
  }

  if (hasAdvantage && hasDisadvantage) {
    return { hasAdvantage: false, hasDisadvantage: false }
  }
  return { hasAdvantage, hasDisadvantage }
}

export function getDefenseModifiers(defenderConditions: ConditionName[]) {
  let attackerAdvantage = false
  let attackerDisadvantage = false

  for (const cond of defenderConditions) {
    const effect = CONDITION_EFFECTS[cond]
    if (effect.attackedWithAdvantage) attackerAdvantage = true
    if (effect.attackedWithDisadvantage) attackerDisadvantage = true
  }

  if (attackerAdvantage && attackerDisadvantage) {
    return { attackerAdvantage: false, attackerDisadvantage: false }
  }
  return { attackerAdvantage, attackerDisadvantage }
}

export function tickConditions(
  conditions: ActiveCondition[]
): ActiveCondition[] {
  return conditions
    .map((c) => ({
      ...c,
      roundsRemaining:
        c.roundsRemaining !== null ? c.roundsRemaining - 1 : null,
    }))
    .filter((c) => c.roundsRemaining === null || c.roundsRemaining > 0)
}
