export const schema = gql`
  type Lobby {
    id: Int!
    sessionCode: String!
    qrUrl: String
    campaignId: Int!
    createdByUserId: Int
    state: String!
    currentPhase: String!
    minPlayers: Int!
    maxPlayers: Int!
    startedAt: DateTime
    endedAt: DateTime
    createdAt: DateTime!
    updatedAt: DateTime!
    campaign: Campaign!
    players: [LobbyPlayer]!
    sessions: [GameSession]!
  }

  type Query {
    lobbies: [Lobby!]! @requireAuth
    lobby(id: Int!): Lobby @requireAuth
    lobbyByCode(sessionCode: String!): Lobby @skipAuth
  }

  input CreateLobbyInput {
    sessionCode: String!
    qrUrl: String
    campaignId: Int!
    createdByUserId: Int
    state: String!
    currentPhase: String!
    minPlayers: Int!
    maxPlayers: Int!
    startedAt: DateTime
    endedAt: DateTime
  }

  input UpdateLobbyInput {
    sessionCode: String
    qrUrl: String
    campaignId: Int
    createdByUserId: Int
    state: String
    currentPhase: String
    minPlayers: Int
    maxPlayers: Int
    startedAt: DateTime
    endedAt: DateTime
  }

  input CreateCampaignLobbyInput {
    campaignId: Int!
    minPlayers: Int
    maxPlayers: Int
  }

  input JoinLobbyInput {
    sessionCode: String!
    playerName: String!
    userId: Int
    characterId: Int
  }

  type Mutation {
    createLobby(input: CreateLobbyInput!): Lobby! @requireAuth
    createCampaignLobby(input: CreateCampaignLobbyInput!): Lobby! @requireAuth
    joinLobby(input: JoinLobbyInput!): LobbyPlayer! @skipAuth
    setLobbyReady(lobbyPlayerId: Int!, ready: Boolean!): LobbyPlayer! @skipAuth
    startLobbyGame(lobbyId: Int!, force: Boolean): GameSession! @requireAuth
    updateLobby(id: Int!, input: UpdateLobbyInput!): Lobby! @requireAuth
    deleteLobby(id: Int!): Lobby! @requireAuth
  }
`
