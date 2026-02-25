import {
  applyHpChange,
  resolveAttackRoll,
  resolveSavingThrow,
} from 'src/lib/rules/dnd5e/combatResolver'
import { abilityModifier, proficiencyBonusForLevel } from 'src/lib/rules/dnd5e/characterRules'

describe('dnd combat rules', () => {
  it('computes ability modifiers', () => {
    expect(abilityModifier(8)).toBe(-1)
    expect(abilityModifier(10)).toBe(0)
    expect(abilityModifier(18)).toBe(4)
  })

  it('computes proficiency bonus by level', () => {
    expect(proficiencyBonusForLevel(1)).toBe(2)
    expect(proficiencyBonusForLevel(5)).toBe(3)
    expect(proficiencyBonusForLevel(17)).toBe(6)
  })

  it('resolves attack and save structures', () => {
    const attack = resolveAttackRoll({
      attackBonus: 5,
      targetAC: 13,
      hasAdvantage: true,
      hasDisadvantage: true,
    })
    expect(attack.d20.mode).toBe('normal')
    expect(typeof attack.isHit).toBe('boolean')

    const save = resolveSavingThrow({
      score: 14,
      proficiencyBonus: 2,
      proficient: true,
      dc: 12,
      hasAdvantage: false,
      hasDisadvantage: false,
    })
    expect(typeof save.success).toBe('boolean')
  })

  it('clamps hp changes correctly', () => {
    expect(applyHpChange(10, -8, 15)).toBe(2)
    expect(applyHpChange(2, -10, 15)).toBe(0)
    expect(applyHpChange(10, 10, 15)).toBe(15)
  })
})
