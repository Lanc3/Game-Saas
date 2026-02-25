export const schema = gql`
  type Campaign {
    id: Int!
    campaignId: String!
    title: String!
    description: String!
    gameLibraryId: Int!
    canonicalJson: String!
    sourceDescriptor: String
    publishingStatus: String!
    createdByUserId: Int
    createdAt: DateTime!
    updatedAt: DateTime!
    gameLibrary: GameLibrary!
    locations: [CampaignLocation]!
    travelPaths: [TravelPath]!
    dungeons: [DungeonLayout]!
    lobbies: [Lobby]!
    gameSessions: [GameSession]!
  }

  type Query {
    campaigns: [Campaign!]! @requireAuth
    campaign(id: Int!): Campaign @requireAuth
    exportCampaignJson(id: Int!): String! @requireAuth
  }

  input CreateCampaignInput {
    campaignId: String!
    title: String!
    description: String!
    gameLibraryId: Int!
    canonicalJson: String!
    sourceDescriptor: String
    publishingStatus: String!
    createdByUserId: Int
  }

  input UpdateCampaignInput {
    campaignId: String
    title: String
    description: String
    gameLibraryId: Int
    canonicalJson: String
    sourceDescriptor: String
    publishingStatus: String
    createdByUserId: Int
  }

  input CreateCampaignFromDescriptorInput {
    title: String!
    description: String!
    descriptorText: String
    gameLibraryId: Int!
  }

  type Mutation {
    createCampaign(input: CreateCampaignInput!): Campaign! @requireAuth
    createCampaignFromDescriptor(input: CreateCampaignFromDescriptorInput!): Campaign!
      @requireAuth
    updateCampaign(id: Int!, input: UpdateCampaignInput!): Campaign!
      @requireAuth
    deleteCampaign(id: Int!): Campaign! @requireAuth
  }
`
