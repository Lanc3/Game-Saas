import type { APIGatewayEvent, Context } from 'aws-lambda'

import { db } from 'src/lib/db'
import { calculateDerivedStats } from 'src/lib/rules/dnd5e/characterRules'

export const handler = async (event: APIGatewayEvent, _context: Context) => {
  if (event.httpMethod === 'GET') {
    const playerId = event.queryStringParameters?.playerId
    const characters = await db.character.findMany({
      where: playerId ? { playerId: Number(playerId) } : undefined,
      orderBy: { createdAt: 'desc' },
    })
    return {
      statusCode: 200,
      body: JSON.stringify(characters),
    }
  }

  if (event.httpMethod === 'POST') {
    const payload = JSON.parse(event.body || '{}')
    const derived = calculateDerivedStats({
      className: payload.class,
      level: payload.level ?? 1,
      abilityScores: payload.abilityScores,
    })
    const created = await db.character.create({
      data: {
        playerId: payload.playerId ? Number(payload.playerId) : undefined,
        name: payload.name,
        race: payload.race,
        subrace: payload.subrace,
        class: payload.class,
        level: payload.level ?? 1,
        abilityScores: JSON.stringify(payload.abilityScores),
        hpMax: derived.hpMax,
        hpCurrent: derived.hpMax,
        ac: derived.ac,
        proficiencies: JSON.stringify(payload.proficiencies || []),
        savingThrows: JSON.stringify(payload.savingThrows || []),
        spells: JSON.stringify(payload.spells || []),
        equipment: JSON.stringify(payload.equipment || []),
        features: JSON.stringify(payload.features || []),
        derivedStats: JSON.stringify(derived),
      },
    })
    return {
      statusCode: 201,
      body: JSON.stringify(created),
    }
  }

  return {
    statusCode: 405,
    body: JSON.stringify({ error: 'Method not allowed' }),
  }
}
