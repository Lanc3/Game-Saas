export interface SpellDefinition {
  name: string
  level: number
  school: string
  castingTime: string
  range: number
  areaType?: 'single' | 'sphere' | 'cone' | 'line' | 'cube'
  areaRadius?: number
  duration: string
  concentration: boolean
  saveType?: string
  attackRoll: boolean
  damageType?: string
  damageDice?: string
  healDice?: string
  description: string
}

export const CANTRIPS: SpellDefinition[] = [
  {
    name: 'Fire Bolt',
    level: 0,
    school: 'Evocation',
    castingTime: '1 action',
    range: 120,
    areaType: 'single',
    duration: 'Instantaneous',
    concentration: false,
    attackRoll: true,
    damageType: 'fire',
    damageDice: '1d10',
    description: 'Hurl a mote of fire at a creature or object within range.',
  },
  {
    name: 'Sacred Flame',
    level: 0,
    school: 'Evocation',
    castingTime: '1 action',
    range: 60,
    areaType: 'single',
    duration: 'Instantaneous',
    concentration: false,
    attackRoll: false,
    saveType: 'DEX',
    damageType: 'radiant',
    damageDice: '1d8',
    description: 'Flame-like radiance descends on a creature. DEX save or take damage.',
  },
  {
    name: 'Ray of Frost',
    level: 0,
    school: 'Evocation',
    castingTime: '1 action',
    range: 60,
    areaType: 'single',
    duration: 'Instantaneous',
    concentration: false,
    attackRoll: true,
    damageType: 'cold',
    damageDice: '1d8',
    description: 'A frigid beam of blue-white light. On hit, reduces speed by 10ft.',
  },
]

export const LEVEL_1_SPELLS: SpellDefinition[] = [
  {
    name: 'Magic Missile',
    level: 1,
    school: 'Evocation',
    castingTime: '1 action',
    range: 120,
    areaType: 'single',
    duration: 'Instantaneous',
    concentration: false,
    attackRoll: false,
    damageType: 'force',
    damageDice: '3d4+3',
    description: 'Three darts of magical force hit automatically for 1d4+1 each.',
  },
  {
    name: 'Cure Wounds',
    level: 1,
    school: 'Evocation',
    castingTime: '1 action',
    range: 5,
    areaType: 'single',
    duration: 'Instantaneous',
    concentration: false,
    attackRoll: false,
    healDice: '1d8',
    description: 'Heal a creature you touch for 1d8 + spellcasting modifier.',
  },
  {
    name: 'Shield of Faith',
    level: 1,
    school: 'Abjuration',
    castingTime: '1 bonus action',
    range: 60,
    areaType: 'single',
    duration: '10 minutes',
    concentration: true,
    attackRoll: false,
    description: 'A shimmering field grants +2 AC for the duration.',
  },
  {
    name: 'Burning Hands',
    level: 1,
    school: 'Evocation',
    castingTime: '1 action',
    range: 15,
    areaType: 'cone',
    areaRadius: 3,
    duration: 'Instantaneous',
    concentration: false,
    attackRoll: false,
    saveType: 'DEX',
    damageType: 'fire',
    damageDice: '3d6',
    description: 'Flames shoot from fingertips in a 15ft cone. DEX save for half.',
  },
  {
    name: 'Thunderwave',
    level: 1,
    school: 'Evocation',
    castingTime: '1 action',
    range: 5,
    areaType: 'cube',
    areaRadius: 3,
    duration: 'Instantaneous',
    concentration: false,
    attackRoll: false,
    saveType: 'CON',
    damageType: 'thunder',
    damageDice: '2d8',
    description: 'A wave of thunderous force. CON save or take 2d8 and be pushed 10ft.',
  },
]

export const ALL_SPELLS = [...CANTRIPS, ...LEVEL_1_SPELLS]

export const SPELL_SLOT_TABLE: Record<number, number[]> = {
  1: [2],
  2: [3],
  3: [4, 2],
  4: [4, 3],
  5: [4, 3, 2],
}

export function getSpellSlots(level: number): { level: number; max: number }[] {
  const slots = SPELL_SLOT_TABLE[Math.min(level, 5)] || [2]
  return slots.map((max, idx) => ({ level: idx + 1, max }))
}

export function parseDamageDice(dice: string): {
  count: number
  sides: number
  modifier: number
} {
  const match = dice.match(/^(\d+)d(\d+)(?:\+(\d+))?$/)
  if (!match) return { count: 1, sides: 6, modifier: 0 }
  return {
    count: parseInt(match[1]),
    sides: parseInt(match[2]),
    modifier: match[3] ? parseInt(match[3]) : 0,
  }
}
