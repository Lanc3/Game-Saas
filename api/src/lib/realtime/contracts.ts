import { z } from 'zod'

export const LobbyJoinSchema = z.object({
  sessionId: z.string().min(1),
  playerId: z.string().min(1),
  playerName: z.string().min(1),
  role: z.enum(['player', 'dm']).default('player'),
})

export const ActionRequestSchema = z.object({
  actionType: z.string().min(1),
  params: z.record(z.string(), z.unknown()).default({}),
})

export const GameEventSchema = z.object({
  seq: z.number().int().nonnegative(),
  type: z.string().min(1),
  payload: z.record(z.string(), z.unknown()),
})

export const GameStateSchema = z.object({
  sessionId: z.string(),
  state: z.string(),
  roundNumber: z.number(),
  activeActorId: z.string().nullable().optional(),
  initiativeOrder: z.array(z.string()).optional(),
  currentTurnIndex: z.number().optional(),
  activeDungeonKey: z.string().nullable().optional(),
  players: z
    .array(
      z.object({
        id: z.number(),
        playerName: z.string(),
        gridX: z.number().nullable().optional(),
        gridY: z.number().nullable().optional(),
        hpCurrent: z.number().nullable().optional(),
        hpMax: z.number().nullable().optional(),
        conditions: z.string().nullable().optional(),
        ready: z.boolean(),
        characterId: z.number().nullable().optional(),
      })
    )
    .optional(),
})

export const NarrativeSchema = z.object({
  sessionId: z.string(),
  text: z.string(),
  senderName: z.string().default('DM'),
})

export const DiceRollSchema = z.object({
  sessionId: z.string(),
  roller: z.string(),
  rollerName: z.string(),
  diceType: z.string(),
  rolls: z.array(z.number()),
  total: z.number(),
  isPrivate: z.boolean().default(false),
  isCritical: z.boolean().default(false),
  isNat1: z.boolean().default(false),
  label: z.string().optional(),
})

export const TurnNotifySchema = z.object({
  sessionId: z.string(),
  playerId: z.string(),
  playerName: z.string(),
  message: z.string().default("It's your turn!"),
})

export const PositionUpdateSchema = z.object({
  sessionId: z.string(),
  playerId: z.string(),
  playerName: z.string(),
  gridX: z.number(),
  gridY: z.number(),
  path: z
    .array(z.object({ x: z.number(), y: z.number() }))
    .optional(),
})

export const CombatResultSchema = z.object({
  sessionId: z.string(),
  attackerId: z.string(),
  attackerName: z.string(),
  targetId: z.string(),
  targetName: z.string(),
  actionType: z.string(),
  hit: z.boolean(),
  damage: z.number().optional(),
  isCritical: z.boolean().default(false),
  d20Roll: z.number().optional(),
  remainingHp: z.number().optional(),
})

export const ChatMessageSchema = z.object({
  sessionId: z.string(),
  senderType: z.enum(['DM', 'PLAYER', 'SYSTEM']),
  senderId: z.string().optional(),
  senderName: z.string(),
  message: z.string(),
  isPrivate: z.boolean().default(false),
  recipientId: z.string().optional(),
})

export const HpUpdateSchema = z.object({
  sessionId: z.string(),
  targetId: z.string(),
  targetName: z.string(),
  oldHp: z.number(),
  newHp: z.number(),
  hpMax: z.number(),
  cause: z.string().optional(),
})

export const PlayerActionSubmitSchema = z.object({
  sessionId: z.string(),
  actorId: z.string(),
  actionType: z.string(),
  targetId: z.string().optional(),
  targetX: z.number().optional(),
  targetY: z.number().optional(),
  params: z.record(z.string(), z.unknown()).default({}),
  path: z
    .array(z.object({ x: z.number(), y: z.number() }))
    .optional(),
})

export const PositionSelectSchema = z.object({
  sessionId: z.string(),
  playerId: z.string(),
  gridX: z.number(),
  gridY: z.number(),
})

export const ReadyStateSchema = z.object({
  sessionId: z.string(),
  playerId: z.string(),
  ready: z.boolean(),
})

export type LobbyJoinPayload = z.infer<typeof LobbyJoinSchema>
export type ActionRequestPayload = z.infer<typeof ActionRequestSchema>
export type GameEventPayload = z.infer<typeof GameEventSchema>
export type GameStatePayload = z.infer<typeof GameStateSchema>
export type NarrativePayload = z.infer<typeof NarrativeSchema>
export type DiceRollPayload = z.infer<typeof DiceRollSchema>
export type TurnNotifyPayload = z.infer<typeof TurnNotifySchema>
export type PositionUpdatePayload = z.infer<typeof PositionUpdateSchema>
export type CombatResultPayload = z.infer<typeof CombatResultSchema>
export type ChatMessagePayload = z.infer<typeof ChatMessageSchema>
export type HpUpdatePayload = z.infer<typeof HpUpdateSchema>

export const realtimeEventNames = {
  lobbyJoin: 'lobby:join',
  lobbyState: 'lobby:state',
  gameStart: 'game:start',
  gameState: 'game:state',
  gameNarrative: 'game:narrative',
  gameDiceRoll: 'game:dice-roll',
  gameTurnNotify: 'game:turn-notify',
  gamePositionUpdate: 'game:position-update',
  gameCombatResult: 'game:combat-result',
  gameChat: 'game:chat',
  gameHpUpdate: 'game:hp-update',
  actionRequest: 'action:request',
  actionResolve: 'action:resolve',
  gameEvent: 'game:event',
  playerActionSubmit: 'player:action-submit',
  playerPositionSelect: 'player:position-select',
  playerReadyState: 'player:ready-state',
} as const
