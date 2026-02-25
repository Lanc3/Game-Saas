export const schema = gql`
  type EnemyTemplate {
    id: Int!
    templateKey: String!
    name: String!
    statBlockRef: String!
    challengeRating: String!
    role: String!
    size: String
    creatureType: String
    alignment: String
    aiProfile: String!
    defaultSpawn: String!
    editorMeta: String
    enabled: Boolean!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Query {
    enemyTemplates: [EnemyTemplate!]! @requireAuth
    enemyTemplate(id: Int!): EnemyTemplate @requireAuth
  }

  input CreateEnemyTemplateInput {
    templateKey: String!
    name: String!
    statBlockRef: String!
    challengeRating: String!
    role: String!
    size: String
    creatureType: String
    alignment: String
    aiProfile: String!
    defaultSpawn: String!
    editorMeta: String
    enabled: Boolean!
  }

  input UpdateEnemyTemplateInput {
    templateKey: String
    name: String
    statBlockRef: String
    challengeRating: String
    role: String
    size: String
    creatureType: String
    alignment: String
    aiProfile: String
    defaultSpawn: String
    editorMeta: String
    enabled: Boolean
  }

  type Mutation {
    createEnemyTemplate(input: CreateEnemyTemplateInput!): EnemyTemplate!
      @requireAuth
    updateEnemyTemplate(
      id: Int!
      input: UpdateEnemyTemplateInput!
    ): EnemyTemplate! @requireAuth
    deleteEnemyTemplate(id: Int!): EnemyTemplate! @requireAuth
  }
`
