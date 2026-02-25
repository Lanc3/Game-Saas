import { rollDie } from 'src/lib/dice/secureDice'
import { abilityModifier } from 'src/lib/rules/dnd5e/characterRules'

export interface InitiativeEntry {
  id: string
  name: string
  dexScore: number
  roll: number
  modifier: number
  total: number
  isPlayer: boolean
}

export function rollInitiativeForAll(
  players: { id: string; name: string; dexScore: number }[],
  enemies: { id: string; name: string; dexScore: number }[] = []
): InitiativeEntry[] {
  const allCombatants = [
    ...players.map((p) => ({ ...p, isPlayer: true })),
    ...enemies.map((e) => ({ ...e, isPlayer: false })),
  ]

  const entries: InitiativeEntry[] = allCombatants.map((c) => {
    const roll = rollDie(20)
    const mod = abilityModifier(c.dexScore)
    return {
      id: c.id,
      name: c.name,
      dexScore: c.dexScore,
      roll,
      modifier: mod,
      total: roll + mod,
      isPlayer: c.isPlayer,
    }
  })

  entries.sort((a, b) => {
    if (b.total !== a.total) return b.total - a.total
    if (b.dexScore !== a.dexScore) return b.dexScore - a.dexScore
    return rollDie(20) - rollDie(20)
  })

  return entries
}

export function getInitiativeOrder(entries: InitiativeEntry[]): string[] {
  return entries.map((e) => e.id)
}
