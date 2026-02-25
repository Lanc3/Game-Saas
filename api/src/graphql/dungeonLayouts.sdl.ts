export const schema = gql`
  type DungeonLayout {
    id: Int!
    campaignId: Int!
    key: String!
    name: String!
    width: Int!
    height: Int!
    isIsometric: Boolean!
    gridJson: String!
    previewJson: String
    createdAt: DateTime!
    updatedAt: DateTime!
    campaign: Campaign!
    entities: [DungeonEntity]!
    locationLinks: [CampaignLocation]!
  }

  type Query {
    dungeonLayouts: [DungeonLayout!]! @requireAuth
    dungeonLayout(id: Int!): DungeonLayout @requireAuth
  }

  input CreateDungeonLayoutInput {
    campaignId: Int!
    key: String!
    name: String!
    width: Int!
    height: Int!
    isIsometric: Boolean!
    gridJson: String!
    previewJson: String
  }

  input UpdateDungeonLayoutInput {
    campaignId: Int
    key: String
    name: String
    width: Int
    height: Int
    isIsometric: Boolean
    gridJson: String
    previewJson: String
  }

  type Mutation {
    createDungeonLayout(input: CreateDungeonLayoutInput!): DungeonLayout!
      @requireAuth
    updateDungeonLayout(
      id: Int!
      input: UpdateDungeonLayoutInput!
    ): DungeonLayout! @requireAuth
    deleteDungeonLayout(id: Int!): DungeonLayout! @requireAuth
  }
`
