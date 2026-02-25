import type { QueryResolvers, MutationResolvers } from 'types/graphql'

import { db } from 'src/lib/db'

export const enemyTemplates: QueryResolvers['enemyTemplates'] = () => {
  return db.enemyTemplate.findMany()
}

export const enemyTemplate: QueryResolvers['enemyTemplate'] = ({ id }) => {
  return db.enemyTemplate.findUnique({
    where: { id },
  })
}

export const createEnemyTemplate: MutationResolvers['createEnemyTemplate'] = ({
  input,
}) => {
  return db.enemyTemplate.create({
    data: input,
  })
}

export const updateEnemyTemplate: MutationResolvers['updateEnemyTemplate'] = ({
  id,
  input,
}) => {
  return db.enemyTemplate.update({
    data: input,
    where: { id },
  })
}

export const deleteEnemyTemplate: MutationResolvers['deleteEnemyTemplate'] = ({
  id,
}) => {
  return db.enemyTemplate.delete({
    where: { id },
  })
}
