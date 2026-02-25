export const schema = gql`
  type GameEvent {
    id: Int!
    timestamp: DateTime!
    sessionId: String!
    seq: Int!
    type: String!
    actorId: String
    payload: String!
    rolls: String
    signature: String!
    broadcasted: Boolean!
    createdAt: DateTime!
    updatedAt: DateTime!
    gameSessionId: Int!
    session: GameSession!
  }

  type Query {
    gameEvents: [GameEvent!]! @requireAuth
    gameEvent(id: Int!): GameEvent @requireAuth
  }

  input CreateGameEventInput {
    timestamp: DateTime!
    sessionId: String!
    seq: Int!
    type: String!
    actorId: String
    payload: String!
    rolls: String
    signature: String!
    broadcasted: Boolean!
    gameSessionId: Int!
  }

  input UpdateGameEventInput {
    timestamp: DateTime
    sessionId: String
    seq: Int
    type: String
    actorId: String
    payload: String
    rolls: String
    signature: String
    broadcasted: Boolean
    gameSessionId: Int
  }

  type Mutation {
    createGameEvent(input: CreateGameEventInput!): GameEvent! @requireAuth
    updateGameEvent(id: Int!, input: UpdateGameEventInput!): GameEvent!
      @requireAuth
    deleteGameEvent(id: Int!): GameEvent! @requireAuth
  }
`
