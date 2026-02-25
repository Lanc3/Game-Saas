const CR_XP_TABLE: Record<string, number> = {
  '0': 10,
  '1/8': 25,
  '1/4': 50,
  '1/2': 100,
  '1': 200,
  '2': 450,
  '3': 700,
  '4': 1100,
  '5': 1800,
  '6': 2300,
  '7': 2900,
  '8': 3900,
  '9': 5000,
  '10': 5900,
}

const LEVEL_XP_THRESHOLDS: Record<number, number> = {
  1: 0,
  2: 300,
  3: 900,
  4: 2700,
  5: 6500,
  6: 14000,
  7: 23000,
  8: 34000,
  9: 48000,
  10: 64000,
  11: 85000,
  12: 100000,
  13: 120000,
  14: 140000,
  15: 165000,
  16: 195000,
  17: 225000,
  18: 265000,
  19: 305000,
  20: 355000,
}

export function xpForChallengeRating(cr: string): number {
  return CR_XP_TABLE[cr] ?? 50
}

export function xpThresholdForLevel(level: number): number {
  return LEVEL_XP_THRESHOLDS[level] ?? 0
}

export function checkLevelUp(
  currentXp: number,
  currentLevel: number
): { shouldLevelUp: boolean; newLevel: number } {
  let newLevel = currentLevel
  for (let lvl = currentLevel + 1; lvl <= 20; lvl++) {
    const threshold = LEVEL_XP_THRESHOLDS[lvl]
    if (threshold === undefined || currentXp < threshold) break
    newLevel = lvl
  }
  return {
    shouldLevelUp: newLevel > currentLevel,
    newLevel,
  }
}

export interface CrStatBlock {
  hpMax: number
  ac: number
  attackBonus: number
  damageDice: string
  damageBonus: number
}

const CR_STAT_TABLE: Record<string, CrStatBlock> = {
  '0': { hpMax: 4, ac: 10, attackBonus: 2, damageDice: '1d4', damageBonus: 0 },
  '1/8': { hpMax: 6, ac: 11, attackBonus: 3, damageDice: '1d4', damageBonus: 1 },
  '1/4': { hpMax: 7, ac: 13, attackBonus: 4, damageDice: '1d6', damageBonus: 2 },
  '1/2': { hpMax: 15, ac: 13, attackBonus: 4, damageDice: '1d8', damageBonus: 2 },
  '1': { hpMax: 22, ac: 13, attackBonus: 5, damageDice: '1d8', damageBonus: 3 },
  '2': { hpMax: 33, ac: 14, attackBonus: 5, damageDice: '1d10', damageBonus: 3 },
  '3': { hpMax: 45, ac: 14, attackBonus: 5, damageDice: '2d6', damageBonus: 3 },
  '4': { hpMax: 56, ac: 15, attackBonus: 6, damageDice: '2d8', damageBonus: 4 },
  '5': { hpMax: 70, ac: 15, attackBonus: 7, damageDice: '2d8', damageBonus: 4 },
  '6': { hpMax: 85, ac: 15, attackBonus: 7, damageDice: '2d10', damageBonus: 4 },
  '7': { hpMax: 100, ac: 16, attackBonus: 7, damageDice: '2d10', damageBonus: 4 },
  '8': { hpMax: 115, ac: 16, attackBonus: 8, damageDice: '2d10', damageBonus: 5 },
  '9': { hpMax: 130, ac: 16, attackBonus: 8, damageDice: '3d8', damageBonus: 5 },
  '10': { hpMax: 145, ac: 17, attackBonus: 9, damageDice: '3d8', damageBonus: 5 },
}

export function statsForChallengeRating(cr: string): CrStatBlock {
  return CR_STAT_TABLE[cr] ?? CR_STAT_TABLE['1/4']!
}
