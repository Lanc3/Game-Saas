import { abilityModifier } from 'src/lib/rules/dnd5e/characterRules'
import { rollD20WithAdvantageState, rollDice } from 'src/lib/dice/secureDice'

interface AttackInput {
  attackBonus: number
  targetAC: number
  hasAdvantage?: boolean
  hasDisadvantage?: boolean
}

export const resolveAttackRoll = (input: AttackInput) => {
  const d20 = rollD20WithAdvantageState(
    Boolean(input.hasAdvantage),
    Boolean(input.hasDisadvantage)
  )
  const total = d20.result + input.attackBonus
  const isCritical = d20.result === 20
  const isHit = isCritical || total >= input.targetAC
  return {
    d20,
    total,
    isCritical,
    isHit,
  }
}

export const resolveWeaponDamage = (diceCount: number, diceSides: number, modifier: number, critical = false) => {
  const dice = rollDice(critical ? diceCount * 2 : diceCount, diceSides)
  return {
    rolls: dice.rolls,
    total: Math.max(0, dice.total + modifier),
  }
}

export const resolveSavingThrow = (input: {
  score: number
  proficiencyBonus: number
  proficient: boolean
  dc: number
  hasAdvantage?: boolean
  hasDisadvantage?: boolean
}) => {
  const d20 = rollD20WithAdvantageState(
    Boolean(input.hasAdvantage),
    Boolean(input.hasDisadvantage)
  )
  const mod = abilityModifier(input.score)
  const total =
    d20.result + mod + (input.proficient ? input.proficiencyBonus : 0)
  return {
    d20,
    modifier: mod,
    total,
    success: total >= input.dc,
  }
}

export const applyHpChange = (currentHp: number, delta: number, hpMax: number) =>
  Math.max(0, Math.min(hpMax, currentHp + delta))
