import type {
  QueryResolvers,
  MutationResolvers,
  MapVoteRelationResolvers,
} from 'types/graphql'

import { db } from 'src/lib/db'

export const mapVotes: QueryResolvers['mapVotes'] = () => {
  return db.mapVote.findMany()
}

export const mapVote: QueryResolvers['mapVote'] = ({ id }) => {
  return db.mapVote.findUnique({
    where: { id },
  })
}

export const createMapVote: MutationResolvers['createMapVote'] = ({
  input,
}) => {
  return db.mapVote.create({
    data: input,
  })
}

export const updateMapVote: MutationResolvers['updateMapVote'] = ({
  id,
  input,
}) => {
  return db.mapVote.update({
    data: input,
    where: { id },
  })
}

export const deleteMapVote: MutationResolvers['deleteMapVote'] = ({ id }) => {
  return db.mapVote.delete({
    where: { id },
  })
}

export const MapVote: MapVoteRelationResolvers = {
  session: (_obj, { root }) => {
    return db.mapVote.findUnique({ where: { id: root?.id } }).session()
  },
}
