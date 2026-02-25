export const schema = gql`
  type CampaignLocation {
    id: Int!
    locationKey: String!
    campaignId: Int!
    name: String!
    description: String
    x: Int!
    y: Int!
    dungeonLayoutId: Int
    metadata: String
    campaign: Campaign!
    dungeonLayout: DungeonLayout
    pathsFrom: [TravelPath]!
    pathsTo: [TravelPath]!
  }

  type Query {
    campaignLocations: [CampaignLocation!]! @requireAuth
    campaignLocation(id: Int!): CampaignLocation @requireAuth
  }

  input CreateCampaignLocationInput {
    locationKey: String!
    campaignId: Int!
    name: String!
    description: String
    x: Int!
    y: Int!
    dungeonLayoutId: Int
    metadata: String
  }

  input UpdateCampaignLocationInput {
    locationKey: String
    campaignId: Int
    name: String
    description: String
    x: Int
    y: Int
    dungeonLayoutId: Int
    metadata: String
  }

  type Mutation {
    createCampaignLocation(
      input: CreateCampaignLocationInput!
    ): CampaignLocation! @requireAuth
    updateCampaignLocation(
      id: Int!
      input: UpdateCampaignLocationInput!
    ): CampaignLocation! @requireAuth
    deleteCampaignLocation(id: Int!): CampaignLocation! @requireAuth
  }
`
