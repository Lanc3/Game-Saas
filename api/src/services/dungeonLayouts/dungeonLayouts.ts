import type {
  QueryResolvers,
  MutationResolvers,
  DungeonLayoutRelationResolvers,
} from 'types/graphql'

import { db } from 'src/lib/db'

export const dungeonLayouts: QueryResolvers['dungeonLayouts'] = () => {
  return db.dungeonLayout.findMany()
}

export const dungeonLayout: QueryResolvers['dungeonLayout'] = ({ id }) => {
  return db.dungeonLayout.findUnique({
    where: { id },
  })
}

export const createDungeonLayout: MutationResolvers['createDungeonLayout'] = ({
  input,
}) => {
  return db.dungeonLayout
    .create({
      data: input,
    })
    .catch(() =>
      db.dungeonLayout.findFirstOrThrow({
        where: {
          campaignId: input.campaignId,
        },
      })
    )
}

export const updateDungeonLayout: MutationResolvers['updateDungeonLayout'] = ({
  id,
  input,
}) => {
  return db.dungeonLayout.update({
    data: input,
    where: { id },
  })
}

export const deleteDungeonLayout: MutationResolvers['deleteDungeonLayout'] = ({
  id,
}) => {
  return db.dungeonLayout.delete({
    where: { id },
  })
}

export const DungeonLayout: DungeonLayoutRelationResolvers = {
  campaign: (_obj, { root }) => {
    return db.dungeonLayout.findUnique({ where: { id: root?.id } }).campaign()
  },
  entities: (_obj, { root }) => {
    return db.dungeonLayout.findUnique({ where: { id: root?.id } }).entities()
  },
  locationLinks: (_obj, { root }) => {
    return db.dungeonLayout
      .findUnique({ where: { id: root?.id } })
      .locationLinks()
  },
}
