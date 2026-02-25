import { ForbiddenError } from '@redwoodjs/graphql-server'

import { consumeActionLimit } from 'src/lib/security/rateLimit'

export const assertAdminRole = (roles: unknown) => {
  const roleList = Array.isArray(roles) ? roles : [roles]
  if (!roleList.includes('admin')) {
    throw new ForbiddenError('Admin role required for this action')
  }
}

export const assertAuthorizedAction = async (
  actorId: string,
  actionType: string,
  allowedActions: string[]
) => {
  await consumeActionLimit(actorId)
  if (!allowedActions.includes(actionType)) {
    throw new ForbiddenError(`Action '${actionType}' is not allowed`)
  }
}
