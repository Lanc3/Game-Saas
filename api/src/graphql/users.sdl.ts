export const schema = gql`
  type User {
    id: Int!
    email: String!
    roles: String!
    displayName: String
    createdAt: DateTime!
    updatedAt: DateTime!
    characters: [Character]!
    lobbyPlayers: [LobbyPlayer]!
  }

  type Query {
    users: [User!]! @requireAuth
    user(id: Int!): User @requireAuth
  }

  input CreateUserInput {
    email: String!
    roles: String!
    displayName: String
  }

  input UpdateUserInput {
    email: String
    roles: String
    displayName: String
  }

  type Mutation {
    createUser(input: CreateUserInput!): User! @requireAuth
    updateUser(id: Int!, input: UpdateUserInput!): User! @requireAuth
    deleteUser(id: Int!): User! @requireAuth
  }
`
