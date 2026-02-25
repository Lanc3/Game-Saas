import type {
  QueryResolvers,
  MutationResolvers,
  TravelPathRelationResolvers,
} from 'types/graphql'

import { db } from 'src/lib/db'

export const travelPaths: QueryResolvers['travelPaths'] = () => {
  return db.travelPath.findMany()
}

export const travelPath: QueryResolvers['travelPath'] = ({ id }) => {
  return db.travelPath.findUnique({
    where: { id },
  })
}

export const createTravelPath: MutationResolvers['createTravelPath'] = ({
  input,
}) => {
  return db.travelPath.upsert({
    where: {
      campaignId_fromNodeId_toNodeId: {
        campaignId: input.campaignId,
        fromNodeId: input.fromNodeId,
        toNodeId: input.toNodeId,
      },
    },
    update: {
      oneWay: input.oneWay ?? false,
      metadata: input.metadata ?? null,
    },
    create: input,
  })
}

export const updateTravelPath: MutationResolvers['updateTravelPath'] = ({
  id,
  input,
}) => {
  return db.travelPath.update({
    data: input,
    where: { id },
  })
}

export const deleteTravelPath: MutationResolvers['deleteTravelPath'] = ({
  id,
}) => {
  return db.travelPath.delete({
    where: { id },
  })
}

export const TravelPath: TravelPathRelationResolvers = {
  campaign: (_obj, { root }) => {
    return db.travelPath.findUnique({ where: { id: root?.id } }).campaign()
  },
  fromNode: (_obj, { root }) => {
    return db.travelPath.findUnique({ where: { id: root?.id } }).fromNode()
  },
  toNode: (_obj, { root }) => {
    return db.travelPath.findUnique({ where: { id: root?.id } }).toNode()
  },
}
