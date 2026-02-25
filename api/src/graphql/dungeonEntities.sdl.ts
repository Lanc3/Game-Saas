export const schema = gql`
  type DungeonEntity {
    id: Int!
    dungeonLayoutId: Int!
    entityId: String!
    type: String!
    x: Int!
    y: Int!
    z: Int!
    data: String!
    createdAt: DateTime!
    updatedAt: DateTime!
    dungeonLayout: DungeonLayout!
  }

  type Query {
    dungeonEntities: [DungeonEntity!]! @requireAuth
    dungeonEntity(id: Int!): DungeonEntity @requireAuth
  }

  input CreateDungeonEntityInput {
    dungeonLayoutId: Int!
    entityId: String!
    type: String!
    x: Int!
    y: Int!
    z: Int!
    data: String!
  }

  input UpdateDungeonEntityInput {
    dungeonLayoutId: Int
    entityId: String
    type: String
    x: Int
    y: Int
    z: Int
    data: String
  }

  type Mutation {
    createDungeonEntity(input: CreateDungeonEntityInput!): DungeonEntity!
      @requireAuth
    updateDungeonEntity(
      id: Int!
      input: UpdateDungeonEntityInput!
    ): DungeonEntity! @requireAuth
    deleteDungeonEntity(id: Int!): DungeonEntity! @requireAuth
  }
`
