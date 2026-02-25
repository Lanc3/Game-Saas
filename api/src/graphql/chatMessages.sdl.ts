export const schema = gql`
  type ChatMessage {
    id: Int!
    gameSessionId: Int!
    senderType: String!
    senderId: String
    senderName: String!
    message: String!
    isPrivate: Boolean!
    recipientId: String
    createdAt: DateTime!
    session: GameSession!
  }

  type Query {
    chatMessages(gameSessionId: Int!): [ChatMessage!]! @skipAuth
  }

  input SendChatMessageInput {
    gameSessionId: Int!
    senderType: String!
    senderId: String
    senderName: String!
    message: String!
    isPrivate: Boolean
    recipientId: String
  }

  type Mutation {
    sendChatMessage(input: SendChatMessageInput!): ChatMessage! @skipAuth
  }
`
