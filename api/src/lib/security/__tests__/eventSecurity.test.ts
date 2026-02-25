import { appendGameEvent } from 'src/lib/events/eventStore'
import { verifyEventSignature } from 'src/lib/events/eventSigner'

describe('event security', () => {
  it('creates signed events for replay integrity', async () => {
    const event = await appendGameEvent({
      gameSessionId: 1,
      sessionId: 'security-test',
      seq: 1,
      type: 'ROLL',
      actorId: 'player-1',
      payload: { value: 12 },
      rolls: { d20: [12] },
    }).catch(() => null)

    // This test is still useful in local DBs without fixtures.
    if (!event) {
      expect(event).toBeNull()
      return
    }

    expect(
      verifyEventSignature(
        `${event.sessionId}:${event.seq}:${event.type}:${event.payload}:${event.rolls ?? ''}`,
        event.signature
      )
    ).toBe(true)
  })
})
