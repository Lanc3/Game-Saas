import crypto from 'node:crypto'

export interface DiceRollResult {
  notation: string
  rolls: number[]
  total: number
}

export const rollDie = (sides: number) => crypto.randomInt(1, sides + 1)

export const rollDice = (count: number, sides: number): DiceRollResult => {
  const rolls = Array.from({ length: count }, () => rollDie(sides))
  return {
    notation: `${count}d${sides}`,
    rolls,
    total: rolls.reduce((acc, value) => acc + value, 0),
  }
}

export const rollD20WithAdvantageState = (
  hasAdvantage: boolean,
  hasDisadvantage: boolean
) => {
  if (hasAdvantage && hasDisadvantage) {
    const single = rollDie(20)
    return {
      mode: 'normal' as const,
      rolls: [single],
      result: single,
    }
  }

  if (hasAdvantage || hasDisadvantage) {
    const first = rollDie(20)
    const second = rollDie(20)
    return {
      mode: hasAdvantage ? ('advantage' as const) : ('disadvantage' as const),
      rolls: [first, second],
      result: hasAdvantage ? Math.max(first, second) : Math.min(first, second),
    }
  }

  const single = rollDie(20)
  return {
    mode: 'normal' as const,
    rolls: [single],
    result: single,
  }
}
