import type {
  QueryResolvers,
  MutationResolvers,
  LobbyPlayerRelationResolvers,
} from 'types/graphql'

import { db } from 'src/lib/db'

export const lobbyPlayers: QueryResolvers['lobbyPlayers'] = () => {
  return db.lobbyPlayer.findMany()
}

export const lobbyPlayer: QueryResolvers['lobbyPlayer'] = ({ id }) => {
  return db.lobbyPlayer.findUnique({
    where: { id },
  })
}

export const createLobbyPlayer: MutationResolvers['createLobbyPlayer'] = ({
  input,
}) => {
  return db.lobbyPlayer
    .create({
      data: {
        ...input,
        ready: input.ready ?? false,
      },
    })
    .catch(async () => {
      const existing = await db.lobbyPlayer.findUnique({
        where: {
          lobbyId_playerName: {
            lobbyId: input.lobbyId,
            playerName: input.playerName,
          },
        },
      })
      if (!existing) {
        throw new Error('Failed to create or fetch lobby player')
      }
      return existing
    })
}

export const updateLobbyPlayer: MutationResolvers['updateLobbyPlayer'] = ({
  id,
  input,
}) => {
  return db.lobbyPlayer.update({
    data: input,
    where: { id },
  })
}

export const deleteLobbyPlayer: MutationResolvers['deleteLobbyPlayer'] = ({
  id,
}) => {
  return db.lobbyPlayer.delete({
    where: { id },
  })
}

export const LobbyPlayer: LobbyPlayerRelationResolvers = {
  lobby: (_obj, { root }) => {
    return db.lobbyPlayer.findUnique({ where: { id: root?.id } }).lobby()
  },
  user: (_obj, { root }) => {
    return db.lobbyPlayer.findUnique({ where: { id: root?.id } }).user()
  },
  character: (_obj, { root }) => {
    return db.lobbyPlayer.findUnique({ where: { id: root?.id } }).character()
  },
}
