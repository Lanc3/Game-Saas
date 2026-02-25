import { rollDice } from 'src/lib/dice/secureDice'

export type AbilityKey = 'STR' | 'DEX' | 'CON' | 'INT' | 'WIS' | 'CHA'

export type AbilityScores = Record<AbilityKey, number>

export const abilityModifier = (score: number) => Math.floor((score - 10) / 2)

export const rollAbilityScore4d6DropLowest = () => {
  const result = rollDice(4, 6)
  const sorted = [...result.rolls].sort((a, b) => a - b)
  const kept = sorted.slice(1)
  return {
    rolls: result.rolls,
    kept,
    total: kept.reduce((acc, value) => acc + value, 0),
  }
}

export const proficiencyBonusForLevel = (level: number) => {
  if (level <= 4) return 2
  if (level <= 8) return 3
  if (level <= 12) return 4
  if (level <= 16) return 5
  return 6
}

export const calculateDerivedStats = (input: {
  className: string
  level: number
  abilityScores: AbilityScores
}) => {
  const conMod = abilityModifier(input.abilityScores.CON)
  const dexMod = abilityModifier(input.abilityScores.DEX)
  const hpBaseByClass: Record<string, number> = {
    fighter: 10,
    cleric: 8,
    rogue: 8,
    wizard: 6,
  }
  const classKey = input.className.toLowerCase()
  const hpBase = hpBaseByClass[classKey] ?? 8
  const hpMax = hpBase + conMod + Math.max(0, input.level - 1) * (Math.floor(hpBase / 2) + 1 + conMod)

  return {
    modifiers: {
      STR: abilityModifier(input.abilityScores.STR),
      DEX: dexMod,
      CON: conMod,
      INT: abilityModifier(input.abilityScores.INT),
      WIS: abilityModifier(input.abilityScores.WIS),
      CHA: abilityModifier(input.abilityScores.CHA),
    },
    proficiencyBonus: proficiencyBonusForLevel(input.level),
    hpMax,
    ac: 10 + dexMod,
  }
}
