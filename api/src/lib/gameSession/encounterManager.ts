import { rollDice } from 'src/lib/dice/secureDice'

export interface EncounterTrigger {
  regionId: string
  regionName: string
  minX: number
  minY: number
  maxX: number
  maxY: number
  monsters: { templateKey: string; count: number; x: number; y: number }[]
  loot?: { name: string; description: string; goldValue: number }[]
  triggered: boolean
}

export interface EncounterResult {
  triggered: boolean
  encounter?: EncounterTrigger
  reason?: string
}

export function checkEncounterTrigger(
  playerPositions: { x: number; y: number }[],
  encounters: EncounterTrigger[]
): EncounterResult {
  for (const encounter of encounters) {
    if (encounter.triggered) continue

    const triggered = playerPositions.some(
      (pos) =>
        pos.x >= encounter.minX &&
        pos.x <= encounter.maxX &&
        pos.y >= encounter.minY &&
        pos.y <= encounter.maxY
    )

    if (triggered) {
      return {
        triggered: true,
        encounter,
        reason: `Players entered ${encounter.regionName}`,
      }
    }
  }

  return { triggered: false }
}

export function parseEncountersFromCampaignJson(
  canonicalJson: string
): EncounterTrigger[] {
  try {
    const data = JSON.parse(canonicalJson)
    if (!data.encounters) return []

    return data.encounters.map(
      (enc: {
        id?: string
        name?: string
        region?: { minX: number; minY: number; maxX: number; maxY: number }
        monsters?: { templateKey: string; count: number; x: number; y: number }[]
        loot?: { name: string; description: string; goldValue: number }[]
      }) => ({
        regionId: enc.id || 'unknown',
        regionName: enc.name || 'Unknown Area',
        minX: enc.region?.minX ?? 0,
        minY: enc.region?.minY ?? 0,
        maxX: enc.region?.maxX ?? 7,
        maxY: enc.region?.maxY ?? 7,
        monsters: enc.monsters || [],
        loot: enc.loot || [],
        triggered: false,
      })
    )
  } catch {
    return []
  }
}

export interface LootDistribution {
  playerId: string
  playerName: string
  items: { name: string; description: string }[]
  gold: number
}

export function distributeLoot(
  loot: { name: string; description: string; goldValue: number }[],
  playerIds: { id: string; name: string }[]
): LootDistribution[] {
  if (playerIds.length === 0 || loot.length === 0) return []

  const totalGold = loot.reduce((sum, item) => sum + item.goldValue, 0)
  const goldPerPlayer = Math.floor(totalGold / playerIds.length)
  const remainder = totalGold % playerIds.length

  const distributions: LootDistribution[] = playerIds.map((player, idx) => ({
    playerId: player.id,
    playerName: player.name,
    items: [],
    gold: goldPerPlayer + (idx === 0 ? remainder : 0),
  }))

  loot.forEach((item, idx) => {
    const recipient = distributions[idx % distributions.length]
    recipient.items.push({ name: item.name, description: item.description })
  })

  return distributions
}

export interface RestResult {
  playerId: string
  playerName: string
  hpBefore: number
  hpAfter: number
  hpMax: number
  hitDiceUsed: number
  healedAmount: number
}

export function resolveShortRest(
  players: {
    id: string
    name: string
    hpCurrent: number
    hpMax: number
    hitDiceSides: number
    conModifier: number
    hitDiceRemaining: number
  }[]
): RestResult[] {
  return players.map((p) => {
    const dicesToSpend = Math.min(p.hitDiceRemaining, 1)
    let healed = 0
    if (dicesToSpend > 0 && p.hpCurrent < p.hpMax) {
      const roll = rollDice(dicesToSpend, p.hitDiceSides)
      healed = Math.max(0, roll.total + p.conModifier)
    }
    const newHp = Math.min(p.hpMax, p.hpCurrent + healed)
    return {
      playerId: p.id,
      playerName: p.name,
      hpBefore: p.hpCurrent,
      hpAfter: newHp,
      hpMax: p.hpMax,
      hitDiceUsed: dicesToSpend,
      healedAmount: newHp - p.hpCurrent,
    }
  })
}

export function resolveLongRest(
  players: { id: string; name: string; hpCurrent: number; hpMax: number }[]
): RestResult[] {
  return players.map((p) => ({
    playerId: p.id,
    playerName: p.name,
    hpBefore: p.hpCurrent,
    hpAfter: p.hpMax,
    hpMax: p.hpMax,
    hitDiceUsed: 0,
    healedAmount: p.hpMax - p.hpCurrent,
  }))
}
