export const schema = gql`
  type TravelPath {
    id: Int!
    campaignId: Int!
    fromNodeId: Int!
    toNodeId: Int!
    oneWay: Boolean!
    metadata: String
    campaign: Campaign!
    fromNode: CampaignLocation!
    toNode: CampaignLocation!
  }

  type Query {
    travelPaths: [TravelPath!]! @requireAuth
    travelPath(id: Int!): TravelPath @requireAuth
  }

  input CreateTravelPathInput {
    campaignId: Int!
    fromNodeId: Int!
    toNodeId: Int!
    oneWay: Boolean!
    metadata: String
  }

  input UpdateTravelPathInput {
    campaignId: Int
    fromNodeId: Int
    toNodeId: Int
    oneWay: Boolean
    metadata: String
  }

  type Mutation {
    createTravelPath(input: CreateTravelPathInput!): TravelPath! @requireAuth
    updateTravelPath(id: Int!, input: UpdateTravelPathInput!): TravelPath!
      @requireAuth
    deleteTravelPath(id: Int!): TravelPath! @requireAuth
  }
`
