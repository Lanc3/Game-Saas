import { listSessionEvents } from 'src/lib/events/eventStore'
import { verifyEventSignature } from 'src/lib/events/eventSigner'

export const buildReplay = async (sessionId: string) => {
  const events = await listSessionEvents(sessionId)
  const replay = events.map((event) => ({
    seq: event.seq,
    type: event.type,
    payload: JSON.parse(event.payload),
    rolls: event.rolls ? JSON.parse(event.rolls) : null,
    timestamp: event.timestamp,
    validSignature: verifyEventSignature(
      `${event.sessionId}:${event.seq}:${event.type}:${event.payload}:${event.rolls ?? ''}`,
      event.signature
    ),
  }))

  return {
    sessionId,
    totalEvents: replay.length,
    replay,
  }
}
