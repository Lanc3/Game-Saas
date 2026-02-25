import type {
  QueryResolvers,
  MutationResolvers,
  GameLibraryRelationResolvers,
} from 'types/graphql'

import { db } from 'src/lib/db'

export const gameLibraries: QueryResolvers['gameLibraries'] = () => {
  return db.gameLibrary.findMany()
}

export const gameLibrary: QueryResolvers['gameLibrary'] = ({ id }) => {
  return db.gameLibrary.findUnique({
    where: { id },
  })
}

export const createGameLibrary: MutationResolvers['createGameLibrary'] = ({
  input,
}) => {
  return db.gameLibrary.create({
    data: input,
  })
}

export const updateGameLibrary: MutationResolvers['updateGameLibrary'] = ({
  id,
  input,
}) => {
  return db.gameLibrary.update({
    data: input,
    where: { id },
  })
}

export const deleteGameLibrary: MutationResolvers['deleteGameLibrary'] = ({
  id,
}) => {
  return db.gameLibrary.delete({
    where: { id },
  })
}

export const GameLibrary: GameLibraryRelationResolvers = {
  campaigns: (_obj, { root }) => {
    return db.gameLibrary.findUnique({ where: { id: root?.id } }).campaigns()
  },
}
