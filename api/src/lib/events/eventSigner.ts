import crypto from 'node:crypto'

const defaultSecret = 'dev-only-signing-secret'

const getSecret = () => process.env.EVENT_SIGNING_SECRET || defaultSecret

export const signEventPayload = (payload: string) =>
  crypto.createHmac('sha256', getSecret()).update(payload).digest('hex')

export const verifyEventSignature = (payload: string, signature: string) => {
  const expected = signEventPayload(payload)
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
}
