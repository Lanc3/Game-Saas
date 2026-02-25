import type { Server as HttpServer } from 'node:http'

import { Server } from 'socket.io'

import {
  ActionRequestSchema,
  LobbyJoinSchema,
  PositionSelectSchema,
  PlayerActionSubmitSchema,
  ChatMessageSchema,
  ReadyStateSchema,
  realtimeEventNames,
} from 'src/lib/realtime/contracts'

let io: Server | undefined

export const getIO = () => io

export const broadcastToSession = (
  sessionId: string,
  event: string,
  data: unknown
) => {
  if (io) {
    io.to(sessionId).emit(event, data)
  }
}

export const broadcastToDM = (
  sessionId: string,
  event: string,
  data: unknown
) => {
  if (io) {
    io.to(`dm:${sessionId}`).emit(event, data)
  }
}

export const getOrCreateSocketServer = (server: HttpServer) => {
  if (io) {
    return io
  }

  io = new Server(server, {
    cors: {
      origin: '*',
    },
  })

  io.on('connection', (socket) => {
    socket.on(realtimeEventNames.lobbyJoin, (payload) => {
      const parsed = LobbyJoinSchema.safeParse(payload)
      if (!parsed.success) {
        socket.emit('action:resolve', {
          ok: false,
          error: 'Invalid lobby:join payload',
        })
        return
      }
      socket.join(parsed.data.sessionId)
      if (parsed.data.role === 'dm') {
        socket.join(`dm:${parsed.data.sessionId}`)
      }
    })

    socket.on(realtimeEventNames.actionRequest, (payload) => {
      const parsed = ActionRequestSchema.safeParse(payload)
      if (!parsed.success) {
        socket.emit('action:resolve', {
          ok: false,
          error: 'Invalid action:request payload',
        })
        return
      }
      socket.emit('action:resolve', {
        ok: true,
        actionType: parsed.data.actionType,
      })
    })

    socket.on(realtimeEventNames.playerPositionSelect, (payload) => {
      const parsed = PositionSelectSchema.safeParse(payload)
      if (!parsed.success) return
      socket.to(parsed.data.sessionId).emit(
        realtimeEventNames.gamePositionUpdate,
        {
          sessionId: parsed.data.sessionId,
          playerId: parsed.data.playerId,
          gridX: parsed.data.gridX,
          gridY: parsed.data.gridY,
        }
      )
    })

    socket.on(realtimeEventNames.playerActionSubmit, (payload) => {
      const parsed = PlayerActionSubmitSchema.safeParse(payload)
      if (!parsed.success) return
      const d = parsed.data

      if (d.actionType === 'MOVE') {
        io?.to(d.sessionId).emit(realtimeEventNames.gamePositionUpdate, {
          sessionId: d.sessionId,
          playerId: d.actorId,
          playerName: '',
          gridX: d.targetX ?? 0,
          gridY: d.targetY ?? 0,
          path: d.path,
        })
      }

      if (d.actionType === 'ATTACK' && d.params) {
        io?.to(d.sessionId).emit(realtimeEventNames.gameCombatResult, {
          sessionId: d.sessionId,
          attackerId: d.actorId,
          attackerName: (d.params as Record<string, unknown>).attackerName ?? '',
          targetId: d.targetId ?? '',
          targetName: (d.params as Record<string, unknown>).targetName ?? '',
          actionType: 'ATTACK',
          hit: Boolean((d.params as Record<string, unknown>).isHit),
          damage: Number((d.params as Record<string, unknown>).damageTotal ?? 0),
          isCritical: Boolean((d.params as Record<string, unknown>).isCritical),
          attackRoll: (d.params as Record<string, unknown>).attackRoll,
          damageRoll: (d.params as Record<string, unknown>).damageRoll,
          targetX: d.targetX,
          targetY: d.targetY,
          remainingHp: (d.params as Record<string, unknown>).remainingHp,
        })
      }

      socket.to(d.sessionId).emit(realtimeEventNames.gameEvent, {
        type: d.actionType,
        actorId: d.actorId,
        payload: d,
      })
    })

    socket.on(realtimeEventNames.gameChat, (payload) => {
      const parsed = ChatMessageSchema.safeParse(payload)
      if (!parsed.success) return
      if (parsed.data.isPrivate && parsed.data.recipientId) {
        socket.to(parsed.data.sessionId).emit(realtimeEventNames.gameChat, parsed.data)
      } else {
        io?.to(parsed.data.sessionId).emit(realtimeEventNames.gameChat, parsed.data)
      }
    })

    socket.on(realtimeEventNames.playerReadyState, (payload) => {
      const parsed = ReadyStateSchema.safeParse(payload)
      if (!parsed.success) return
      socket.to(parsed.data.sessionId).emit(
        realtimeEventNames.playerReadyState,
        parsed.data
      )
    })

    socket.on('disconnect', () => {
      // cleanup handled by Socket.io room management
    })
  })

  return io
}
