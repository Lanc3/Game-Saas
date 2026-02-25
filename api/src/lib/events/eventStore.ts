import { db } from 'src/lib/db'
import { signEventPayload } from 'src/lib/events/eventSigner'

export interface AppendEventInput {
  gameSessionId: number
  sessionId: string
  seq: number
  type: string
  actorId?: string
  payload: Record<string, unknown>
  rolls?: Record<string, unknown>
  broadcasted?: boolean
}

export const appendGameEvent = async (input: AppendEventInput) => {
  const normalizedPayload = JSON.stringify(input.payload)
  const normalizedRolls = input.rolls ? JSON.stringify(input.rolls) : null

  const eventSignature = signEventPayload(
    `${input.sessionId}:${input.seq}:${input.type}:${normalizedPayload}:${normalizedRolls ?? ''}`
  )

  return db.gameEvent.create({
    data: {
      gameSessionId: input.gameSessionId,
      sessionId: input.sessionId,
      seq: input.seq,
      type: input.type,
      actorId: input.actorId,
      payload: normalizedPayload,
      rolls: normalizedRolls ?? undefined,
      signature: eventSignature,
      broadcasted: Boolean(input.broadcasted),
    },
  })
}

export const listSessionEvents = async (sessionId: string) =>
  db.gameEvent.findMany({
    where: { sessionId },
    orderBy: { seq: 'asc' },
  })
