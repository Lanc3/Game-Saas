import type {
  QueryResolvers,
  MutationResolvers,
  DungeonEntityRelationResolvers,
} from 'types/graphql'

import { db } from 'src/lib/db'

export const dungeonEntities: QueryResolvers['dungeonEntities'] = () => {
  return db.dungeonEntity.findMany()
}

export const dungeonEntity: QueryResolvers['dungeonEntity'] = ({ id }) => {
  return db.dungeonEntity.findUnique({
    where: { id },
  })
}

export const createDungeonEntity: MutationResolvers['createDungeonEntity'] = ({
  input,
}) => {
  return db.dungeonEntity
    .create({
      data: input,
    })
    .catch(() =>
      db.dungeonEntity.findFirstOrThrow({
        where: {
          dungeonLayoutId: input.dungeonLayoutId,
        },
      })
    )
}

export const updateDungeonEntity: MutationResolvers['updateDungeonEntity'] = ({
  id,
  input,
}) => {
  return db.dungeonEntity.update({
    data: input,
    where: { id },
  })
}

export const deleteDungeonEntity: MutationResolvers['deleteDungeonEntity'] = ({
  id,
}) => {
  return db.dungeonEntity.delete({
    where: { id },
  })
}

export const DungeonEntity: DungeonEntityRelationResolvers = {
  dungeonLayout: (_obj, { root }) => {
    return db.dungeonEntity
      .findUnique({ where: { id: root?.id } })
      .dungeonLayout()
  },
}
