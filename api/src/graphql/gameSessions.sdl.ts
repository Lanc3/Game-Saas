export const schema = gql`
  type GameSession {
    id: Int!
    sessionId: String!
    lobbyId: Int!
    campaignId: Int!
    state: String!
    roundNumber: Int!
    activeActorId: String
    phaseData: String
    initiativeOrder: String
    currentTurnIndex: Int!
    activeDungeonId: Int
    createdAt: DateTime!
    updatedAt: DateTime!
    endedAt: DateTime
    lobby: Lobby!
    campaign: Campaign!
    events: [GameEvent]!
    votes: [MapVote]!
    chatMessages: [ChatMessage]!
    sessionEnemies: [SessionEnemy]!
  }

  type SessionEnemy {
    id: Int!
    gameSessionId: Int!
    dungeonEntityId: Int!
    entityId: String!
    name: String!
    hpCurrent: Int!
    hpMax: Int!
    ac: Int!
    attackBonus: Int!
    damageDice: String!
    damageBonus: Int!
    aiProfile: String!
    gridX: Int!
    gridY: Int!
    isAlive: Boolean!
    challengeRating: String!
    conditions: String
  }

  type Query {
    gameSessions: [GameSession!]! @requireAuth
    gameSession(id: Int!): GameSession @requireAuth
    gameSessionBySessionId(sessionId: String!): GameSession @requireAuth
    replaySession(sessionId: String!): String! @requireAuth
  }

  input CreateGameSessionInput {
    sessionId: String!
    lobbyId: Int!
    campaignId: Int!
    state: String!
    roundNumber: Int!
    activeActorId: String
    phaseData: String
    endedAt: DateTime
  }

  input UpdateGameSessionInput {
    sessionId: String
    lobbyId: Int
    campaignId: Int
    state: String
    roundNumber: Int
    activeActorId: String
    phaseData: String
    initiativeOrder: String
    currentTurnIndex: Int
    activeDungeonId: Int
    endedAt: DateTime
  }

  input ActionRequestInput {
    sessionId: String!
    actorId: String!
    actionType: String!
    params: String
  }

  input CastMapVoteInput {
    sessionId: String!
    voterId: String!
    locationKey: String!
  }

  input AdvancePhaseInput {
    sessionId: String!
    action: String!
    data: String
  }

  input SelectPositionInput {
    sessionId: String!
    lobbyPlayerId: Int!
    gridX: Int!
    gridY: Int!
  }

  input PlayerTurnActionInput {
    sessionId: String!
    actorId: String!
    actionType: String!
    targetId: String
    targetX: Int
    targetY: Int
    params: String
  }

  input EnemyTurnActionInput {
    sessionId: String!
    enemyEntityId: String!
    actionType: String!
    targetId: String
    targetX: Int
    targetY: Int
  }

  type Mutation {
    createGameSession(input: CreateGameSessionInput!): GameSession! @requireAuth
    requestAction(input: ActionRequestInput!): GameEvent! @requireAuth
    advancePhase(input: AdvancePhaseInput!): GameSession! @requireAuth
    selectPosition(input: SelectPositionInput!): LobbyPlayer! @skipAuth
    submitPlayerAction(input: PlayerTurnActionInput!): GameEvent! @skipAuth
    submitEnemyAction(input: EnemyTurnActionInput!): GameEvent! @requireAuth
    castMapVote(input: CastMapVoteInput!): MapVote! @skipAuth
    resolveMapVote(sessionId: String!): String! @requireAuth
    updateGameSession(id: Int!, input: UpdateGameSessionInput!): GameSession!
      @requireAuth
    deleteGameSession(id: Int!): GameSession! @requireAuth
  }
`
