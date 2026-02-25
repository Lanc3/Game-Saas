export interface GameAdapter {
  key: string
  title: string
  schemaKey: string
  supportedPhases: string[]
}

const adapters: Record<string, GameAdapter> = {
  dnd5e: {
    key: 'dnd5e',
    title: 'Dungeons & Dragons 5e (SRD)',
    schemaKey: 'dnd-campaign-v1',
    supportedPhases: ['LOBBY', 'TAVERN', 'MAP_VOTE', 'DUNGEON', 'GAME_OVER'],
  },
}

export const getAdapter = (key: string) => adapters[key]
export const listAdapters = () => Object.values(adapters)
