export const schema = gql`
  type GameLibrary {
    id: Int!
    key: String!
    title: String!
    description: String!
    schemaKey: String!
    enabled: Boolean!
    createdAt: DateTime!
    updatedAt: DateTime!
    campaigns: [Campaign]!
  }

  type Query {
    gameLibraries: [GameLibrary!]! @requireAuth
    gameLibrary(id: Int!): GameLibrary @requireAuth
  }

  input CreateGameLibraryInput {
    key: String!
    title: String!
    description: String!
    schemaKey: String!
    enabled: Boolean!
  }

  input UpdateGameLibraryInput {
    key: String
    title: String
    description: String
    schemaKey: String
    enabled: Boolean
  }

  type Mutation {
    createGameLibrary(input: CreateGameLibraryInput!): GameLibrary! @requireAuth
    updateGameLibrary(id: Int!, input: UpdateGameLibraryInput!): GameLibrary!
      @requireAuth
    deleteGameLibrary(id: Int!): GameLibrary! @requireAuth
  }
`
