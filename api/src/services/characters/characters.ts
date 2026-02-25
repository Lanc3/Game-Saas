import type {
  QueryResolvers,
  MutationResolvers,
  CharacterRelationResolvers,
} from 'types/graphql'

import { db } from 'src/lib/db'
import {
  calculateDerivedStats,
  rollAbilityScore4d6DropLowest,
  type AbilityScores,
} from 'src/lib/rules/dnd5e/characterRules'

export const characters: QueryResolvers['characters'] = () => {
  return db.character.findMany()
}

export const character: QueryResolvers['character'] = ({ id }) => {
  return db.character.findUnique({
    where: { id },
  })
}

export const myCharacters: QueryResolvers['myCharacters'] = () => {
  const userId = context.currentUser?.id
  if (typeof userId !== 'number') {
    return []
  }
  return db.character.findMany({
    where: { playerId: userId },
    orderBy: { createdAt: 'desc' },
  })
}

export const rollAbilityArray = () =>
  Array.from({ length: 6 }, () => rollAbilityScore4d6DropLowest().total).sort(
    (a, b) => b - a
  )

export const createCharacter: MutationResolvers['createCharacter'] = ({
  input,
}) => {
  return db.character.create({
    data: input,
  })
}

const buildCharacterFromSheetInput = async (input: {
  playerId?: number
  name: string
  race: string
  subrace?: string
  class: string
  level?: number
  generationMode: '4d6' | 'point-buy'
  abilityScores?: string
  proficiencies?: string
  savingThrows?: string
  spells?: string
  equipment?: string
  features?: string
}) => {
  const level = input.level ?? 1
  let scores: AbilityScores
  if (input.generationMode === '4d6') {
    const rolled = rollAbilityArray()
    scores = {
      STR: rolled[0],
      DEX: rolled[1],
      CON: rolled[2],
      INT: rolled[3],
      WIS: rolled[4],
      CHA: rolled[5],
    }
  } else {
    scores = JSON.parse(
      input.abilityScores ||
        JSON.stringify({
          STR: 15,
          DEX: 14,
          CON: 13,
          INT: 12,
          WIS: 10,
          CHA: 8,
        })
    )
  }
  const derived = calculateDerivedStats({
    className: input.class,
    level,
    abilityScores: scores,
  })
  return {
    playerId: input.playerId,
    name: input.name,
    race: input.race,
    subrace: input.subrace,
    class: input.class,
    level,
    abilityScores: JSON.stringify(scores),
    hpMax: derived.hpMax,
    hpCurrent: derived.hpMax,
    ac: derived.ac,
    proficiencies: input.proficiencies ?? '[]',
    savingThrows: input.savingThrows ?? '[]',
    spells: input.spells ?? '[]',
    equipment: input.equipment ?? '[]',
    features: input.features ?? '[]',
    derivedStats: JSON.stringify(derived),
  }
}

export const createMyCharacter = async ({
  input,
}: {
  input: {
    playerId?: number
    name: string
    race: string
    subrace?: string
    class: string
    level?: number
    generationMode: '4d6' | 'point-buy'
    abilityScores?: string
    proficiencies?: string
    savingThrows?: string
    spells?: string
    equipment?: string
    features?: string
  }
}) => {
  const userId = context.currentUser?.id
  if (typeof userId !== 'number') {
    throw new Error('Must be authenticated to create a character')
  }
  const data = await buildCharacterFromSheetInput({
    ...input,
    playerId: userId,
  })
  return db.character.create({ data })
}

export const createCharacterSheet = async ({
  input,
}: {
  input: {
    playerId?: number
    name: string
    race: string
    subrace?: string
    class: string
    level?: number
    generationMode: '4d6' | 'point-buy'
    abilityScores?: string
    proficiencies?: string
    savingThrows?: string
    spells?: string
    equipment?: string
    features?: string
  }
}) => {
  const data = await buildCharacterFromSheetInput(input)
  const playerId = input.playerId ?? (context.currentUser?.id as number | undefined)
  return db.character.create({
    data: { ...data, playerId },
  })
}

export const updateCharacter: MutationResolvers['updateCharacter'] = ({
  id,
  input,
}) => {
  return db.character.update({
    data: input,
    where: { id },
  })
}

export const deleteCharacter: MutationResolvers['deleteCharacter'] = ({
  id,
}) => {
  return db.character.delete({
    where: { id },
  })
}

export const Character: CharacterRelationResolvers = {
  player: (_obj, { root }) => {
    return db.character.findUnique({ where: { id: root?.id } }).player()
  },
  lobbyLinks: (_obj, { root }) => {
    return db.character.findUnique({ where: { id: root?.id } }).lobbyLinks()
  },
}
