import crypto from 'node:crypto'

export const makeId = (length = 12) =>
  crypto.randomUUID().replace(/-/g, '').slice(0, length)
