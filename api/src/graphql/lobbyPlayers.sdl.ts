export const schema = gql`
  type LobbyPlayer {
    id: Int!
    lobbyId: Int!
    userId: Int
    playerName: String!
    ready: Boolean!
    characterId: Int
    gridX: Int
    gridY: Int
    initiative: Int
    turnOrder: Int
    hpCurrent: Int
    conditions: String
    joinedAt: DateTime!
    updatedAt: DateTime!
    lobby: Lobby!
    user: User
    character: Character
  }

  type Query {
    lobbyPlayers: [LobbyPlayer!]! @requireAuth
    lobbyPlayer(id: Int!): LobbyPlayer @requireAuth
  }

  input CreateLobbyPlayerInput {
    lobbyId: Int!
    userId: Int
    playerName: String!
    ready: Boolean!
    characterId: Int
    joinedAt: DateTime!
  }

  input UpdateLobbyPlayerInput {
    lobbyId: Int
    userId: Int
    playerName: String
    ready: Boolean
    characterId: Int
    gridX: Int
    gridY: Int
    initiative: Int
    turnOrder: Int
    hpCurrent: Int
    conditions: String
    joinedAt: DateTime
  }

  type Mutation {
    createLobbyPlayer(input: CreateLobbyPlayerInput!): LobbyPlayer! @requireAuth
    updateLobbyPlayer(id: Int!, input: UpdateLobbyPlayerInput!): LobbyPlayer!
      @requireAuth
    deleteLobbyPlayer(id: Int!): LobbyPlayer! @requireAuth
  }
`
