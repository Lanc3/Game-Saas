import type {
  QueryResolvers,
  MutationResolvers,
  GameEventRelationResolvers,
} from 'types/graphql'

import { db } from 'src/lib/db'

export const gameEvents: QueryResolvers['gameEvents'] = () => {
  return db.gameEvent.findMany()
}

export const gameEvent: QueryResolvers['gameEvent'] = ({ id }) => {
  return db.gameEvent.findUnique({
    where: { id },
  })
}

export const createGameEvent: MutationResolvers['createGameEvent'] = ({
  input,
}) => {
  return db.gameEvent.create({
    data: input,
  })
}

export const updateGameEvent: MutationResolvers['updateGameEvent'] = ({
  id,
  input,
}) => {
  return db.gameEvent.update({
    data: input,
    where: { id },
  })
}

export const deleteGameEvent: MutationResolvers['deleteGameEvent'] = ({
  id,
}) => {
  return db.gameEvent.delete({
    where: { id },
  })
}

export const GameEvent: GameEventRelationResolvers = {
  session: (_obj, { root }) => {
    return db.gameEvent.findUnique({ where: { id: root?.id } }).session()
  },
}
