export const schema = gql`
  type MapVote {
    id: Int!
    gameSessionId: Int!
    roundNumber: Int!
    voterId: String!
    locationKey: String!
    createdAt: DateTime!
    session: GameSession!
  }

  type Query {
    mapVotes: [MapVote!]! @requireAuth
    mapVote(id: Int!): MapVote @requireAuth
  }

  input CreateMapVoteInput {
    gameSessionId: Int!
    roundNumber: Int!
    voterId: String!
    locationKey: String!
  }

  input UpdateMapVoteInput {
    gameSessionId: Int
    roundNumber: Int
    voterId: String
    locationKey: String
  }

  type Mutation {
    createMapVote(input: CreateMapVoteInput!): MapVote! @requireAuth
    updateMapVote(id: Int!, input: UpdateMapVoteInput!): MapVote! @requireAuth
    deleteMapVote(id: Int!): MapVote! @requireAuth
  }
`
