import { RateLimiterMemory } from 'rate-limiter-flexible'

const diceLimiter = new RateLimiterMemory({
  points: 30,
  duration: 60,
})

const actionLimiter = new RateLimiterMemory({
  points: 120,
  duration: 60,
})

export const consumeDiceLimit = (key: string) => diceLimiter.consume(`dice:${key}`)
export const consumeActionLimit = (key: string) => actionLimiter.consume(`action:${key}`)
