import { rollDie, rollDice } from 'src/lib/dice/secureDice'
import { abilityModifier, proficiencyBonusForLevel } from 'src/lib/rules/dnd5e/characterRules'
import {
  resolveAttackRoll,
  resolveWeaponDamage,
  resolveSavingThrow,
  applyHpChange,
} from 'src/lib/rules/dnd5e/combatResolver'
import {
  type ConditionName,
  type ActiveCondition,
  getAttackModifiers,
  getDefenseModifiers,
  tickConditions,
} from 'src/lib/rules/dnd5e/conditions'
import { parseDamageDice, type SpellDefinition } from 'src/lib/rules/dnd5e/spells'

export interface CombatantState {
  id: string
  name: string
  isPlayer: boolean
  hpCurrent: number
  hpMax: number
  ac: number
  level: number
  abilityScores: Record<string, number>
  conditions: ActiveCondition[]
  actionUsed: boolean
  bonusActionUsed: boolean
  reactionUsed: boolean
  movementRemaining: number
  movementSpeed: number
  deathSaves: { successes: number; failures: number }
  isAlive: boolean
  isStable: boolean
}

export interface AttackResult {
  attackerId: string
  targetId: string
  d20Roll: number
  totalAttack: number
  targetAC: number
  isHit: boolean
  isCritical: boolean
  damage: number
  damageRolls: number[]
  remainingHp: number
}

export interface SpellCastResult {
  casterId: string
  spellName: string
  targets: string[]
  results: {
    targetId: string
    hit?: boolean
    damage?: number
    healing?: number
    saved?: boolean
    effect?: string
  }[]
}

export function buildCombatant(input: {
  id: string
  name: string
  isPlayer: boolean
  hpCurrent: number
  hpMax: number
  ac: number
  level: number
  abilityScores: Record<string, number>
  conditions?: string
  speed?: number
}): CombatantState {
  const conditions: ActiveCondition[] = input.conditions
    ? JSON.parse(input.conditions)
    : []
  return {
    id: input.id,
    name: input.name,
    isPlayer: input.isPlayer,
    hpCurrent: input.hpCurrent,
    hpMax: input.hpMax,
    ac: input.ac,
    level: input.level,
    abilityScores: input.abilityScores,
    conditions,
    actionUsed: false,
    bonusActionUsed: false,
    reactionUsed: false,
    movementRemaining: input.speed ?? 30,
    movementSpeed: input.speed ?? 30,
    deathSaves: { successes: 0, failures: 0 },
    isAlive: input.hpCurrent > 0,
    isStable: false,
  }
}

export function resetTurnResources(combatant: CombatantState): CombatantState {
  return {
    ...combatant,
    actionUsed: false,
    bonusActionUsed: false,
    reactionUsed: false,
    movementRemaining: combatant.movementSpeed,
    conditions: tickConditions(combatant.conditions),
  }
}

export function resolveAttack(
  attacker: CombatantState,
  target: CombatantState,
  weaponDiceCount = 1,
  weaponDiceSides = 8,
  damageModifierOverride?: number
): AttackResult {
  const strMod = abilityModifier(attacker.abilityScores.STR ?? 10)
  const dexMod = abilityModifier(attacker.abilityScores.DEX ?? 10)
  const profBonus = proficiencyBonusForLevel(attacker.level)
  const attackMod = Math.max(strMod, dexMod)
  const attackBonus = attackMod + profBonus

  const attackerMods = getAttackModifiers(
    attacker.conditions.map((c) => c.name)
  )
  const defenseMods = getDefenseModifiers(
    target.conditions.map((c) => c.name)
  )

  const hasAdvantage = attackerMods.hasAdvantage || defenseMods.attackerAdvantage
  const hasDisadvantage =
    attackerMods.hasDisadvantage || defenseMods.attackerDisadvantage

  const attack = resolveAttackRoll({
    attackBonus,
    targetAC: target.ac,
    hasAdvantage,
    hasDisadvantage,
  })

  const damageMod = damageModifierOverride ?? attackMod
  const damage = attack.isHit
    ? resolveWeaponDamage(weaponDiceCount, weaponDiceSides, damageMod, attack.isCritical)
    : null

  const damageTotal = damage?.total ?? 0
  const newHp = applyHpChange(target.hpCurrent, -damageTotal, target.hpMax)

  return {
    attackerId: attacker.id,
    targetId: target.id,
    d20Roll: attack.d20.result,
    totalAttack: attack.total,
    targetAC: target.ac,
    isHit: attack.isHit,
    isCritical: attack.isCritical,
    damage: damageTotal,
    damageRolls: damage?.rolls ?? [],
    remainingHp: newHp,
  }
}

export function resolveSpellCast(
  caster: CombatantState,
  spell: SpellDefinition,
  targets: CombatantState[],
  spellcastingAbility: string = 'INT'
): SpellCastResult {
  const abilityMod = abilityModifier(
    caster.abilityScores[spellcastingAbility] ?? 10
  )
  const profBonus = proficiencyBonusForLevel(caster.level)
  const spellDC = 8 + profBonus + abilityMod
  const spellAttackBonus = profBonus + abilityMod

  const results = targets.map((target) => {
    if (spell.healDice) {
      const parsed = parseDamageDice(spell.healDice)
      const healRoll = rollDice(parsed.count, parsed.sides)
      const healing = healRoll.total + parsed.modifier + abilityMod
      return { targetId: target.id, healing }
    }

    if (spell.attackRoll) {
      const attack = resolveAttackRoll({
        attackBonus: spellAttackBonus,
        targetAC: target.ac,
      })
      if (!attack.isHit) {
        return { targetId: target.id, hit: false, damage: 0 }
      }
      if (spell.damageDice) {
        const parsed = parseDamageDice(spell.damageDice)
        const dmgRoll = rollDice(
          attack.isCritical ? parsed.count * 2 : parsed.count,
          parsed.sides
        )
        return {
          targetId: target.id,
          hit: true,
          damage: dmgRoll.total + parsed.modifier,
        }
      }
      return { targetId: target.id, hit: true, effect: spell.name }
    }

    if (spell.saveType) {
      const score = target.abilityScores[spell.saveType] ?? 10
      const save = resolveSavingThrow({
        score,
        proficiencyBonus: proficiencyBonusForLevel(target.level),
        proficient: false,
        dc: spellDC,
      })
      if (save.success) {
        if (spell.damageDice) {
          const parsed = parseDamageDice(spell.damageDice)
          const dmgRoll = rollDice(parsed.count, parsed.sides)
          const halfDamage = Math.floor((dmgRoll.total + parsed.modifier) / 2)
          return { targetId: target.id, saved: true, damage: halfDamage }
        }
        return { targetId: target.id, saved: true }
      }
      if (spell.damageDice) {
        const parsed = parseDamageDice(spell.damageDice)
        const dmgRoll = rollDice(parsed.count, parsed.sides)
        return {
          targetId: target.id,
          saved: false,
          damage: dmgRoll.total + parsed.modifier,
        }
      }
      return { targetId: target.id, saved: false, effect: spell.name }
    }

    return { targetId: target.id, effect: spell.name }
  })

  return {
    casterId: caster.id,
    spellName: spell.name,
    targets: targets.map((t) => t.id),
    results,
  }
}

export function resolveDeathSave(combatant: CombatantState): {
  roll: number
  successes: number
  failures: number
  stabilized: boolean
  dead: boolean
  revived: boolean
} {
  const roll = rollDie(20)

  let { successes, failures } = combatant.deathSaves

  if (roll === 20) {
    return {
      roll,
      successes: successes + 1,
      failures,
      stabilized: false,
      dead: false,
      revived: true,
    }
  }

  if (roll === 1) {
    failures += 2
  } else if (roll >= 10) {
    successes += 1
  } else {
    failures += 1
  }

  return {
    roll,
    successes,
    failures,
    stabilized: successes >= 3,
    dead: failures >= 3,
    revived: false,
  }
}

export function checkMassiveDamage(
  currentHp: number,
  damage: number,
  hpMax: number
): boolean {
  const overkill = damage - currentHp
  return overkill >= hpMax
}
