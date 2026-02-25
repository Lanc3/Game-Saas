import type {
  QueryResolvers,
  MutationResolvers,
  CampaignLocationRelationResolvers,
} from 'types/graphql'

import { db } from 'src/lib/db'

export const campaignLocations: QueryResolvers['campaignLocations'] = () => {
  return db.campaignLocation.findMany()
}

export const campaignLocation: QueryResolvers['campaignLocation'] = ({
  id,
}) => {
  return db.campaignLocation.findUnique({
    where: { id },
  })
}

export const createCampaignLocation: MutationResolvers['createCampaignLocation'] =
  ({ input }) => {
    return db.campaignLocation
      .create({
        data: input,
      })
      .catch(() =>
        db.campaignLocation.findFirstOrThrow({
          where: {
            campaignId: input.campaignId,
          },
        })
      )
  }

export const updateCampaignLocation: MutationResolvers['updateCampaignLocation'] =
  ({ id, input }) => {
    return db.campaignLocation.update({
      data: input,
      where: { id },
    })
  }

export const deleteCampaignLocation: MutationResolvers['deleteCampaignLocation'] =
  ({ id }) => {
    return db.campaignLocation.delete({
      where: { id },
    })
  }

export const CampaignLocation: CampaignLocationRelationResolvers = {
  campaign: (_obj, { root }) => {
    return db.campaignLocation
      .findUnique({ where: { id: root?.id } })
      .campaign()
  },
  dungeonLayout: (_obj, { root }) => {
    return db.campaignLocation
      .findUnique({ where: { id: root?.id } })
      .dungeonLayout()
  },
  pathsFrom: (_obj, { root }) => {
    return db.campaignLocation
      .findUnique({ where: { id: root?.id } })
      .pathsFrom()
  },
  pathsTo: (_obj, { root }) => {
    return db.campaignLocation.findUnique({ where: { id: root?.id } }).pathsTo()
  },
}
