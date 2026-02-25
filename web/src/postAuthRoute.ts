import { routes } from '@redwoodjs/router'

type CurrentUserLike =
  | {
      roles?: unknown
    }
  | null
  | undefined

const getRoles = (currentUser: CurrentUserLike): string[] => {
  const { roles } = currentUser ?? {}
  if (typeof roles === 'string') {
    return [roles]
  }
  if (Array.isArray(roles)) {
    return roles.filter((role): role is string => typeof role === 'string')
  }
  return []
}

export const isAdminUser = (currentUser: CurrentUserLike): boolean => {
  return getRoles(currentUser).includes('admin')
}

export const getPostAuthRoute = (currentUser: CurrentUserLike): string => {
  return isAdminUser(currentUser)
    ? routes.adminDashboard()
    : routes.playerDashboard()
}
