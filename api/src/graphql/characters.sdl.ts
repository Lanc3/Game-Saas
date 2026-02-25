export const schema = gql`
  type Character {
    id: Int!
    playerId: Int
    name: String!
    race: String!
    subrace: String
    class: String!
    level: Int!
    xp: Int!
    abilityScores: String!
    hpMax: Int!
    hpCurrent: Int!
    ac: Int!
    proficiencies: String!
    savingThrows: String!
    spells: String
    equipment: String!
    features: String!
    derivedStats: String!
    createdAt: DateTime!
    updatedAt: DateTime!
    player: User
    lobbyLinks: [LobbyPlayer]!
  }

  type Query {
    characters: [Character!]! @requireAuth
    character(id: Int!): Character @requireAuth
    myCharacters: [Character!]! @requireAuth
    rollAbilityArray: [Int!]! @skipAuth
  }

  input CreateCharacterInput {
    playerId: Int
    name: String!
    race: String!
    subrace: String
    class: String!
    level: Int!
    abilityScores: String!
    hpMax: Int!
    hpCurrent: Int!
    ac: Int!
    proficiencies: String!
    savingThrows: String!
    spells: String
    equipment: String!
    features: String!
    derivedStats: String!
  }

  input UpdateCharacterInput {
    playerId: Int
    name: String
    race: String
    subrace: String
    class: String
    level: Int
    abilityScores: String
    hpMax: Int
    hpCurrent: Int
    ac: Int
    proficiencies: String
    savingThrows: String
    spells: String
    equipment: String
    features: String
    derivedStats: String
  }

  input CreateCharacterSheetInput {
    playerId: Int
    name: String!
    race: String!
    subrace: String
    class: String!
    level: Int
    generationMode: String!
    abilityScores: String
    proficiencies: String
    savingThrows: String
    spells: String
    equipment: String
    features: String
  }

  type Mutation {
    createCharacter(input: CreateCharacterInput!): Character! @requireAuth
    createCharacterSheet(input: CreateCharacterSheetInput!): Character! @skipAuth
    createMyCharacter(input: CreateCharacterSheetInput!): Character! @requireAuth
    updateCharacter(id: Int!, input: UpdateCharacterInput!): Character!
      @requireAuth
    deleteCharacter(id: Int!): Character! @requireAuth
  }
`
