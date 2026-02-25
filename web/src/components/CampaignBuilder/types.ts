export type Orientation = 'N' | 'E' | 'S' | 'W'

export interface TilePlacement {
  x: number
  y: number
  tileKey: string
  orientation: Orientation
}

export interface EntityPlacement {
  id: string
  x: number
  y: number
  type: 'enemy' | 'light' | 'prop' | 'playerStart' | 'winZone'
  entityKey: string
  orientation: Orientation
  properties: Record<string, unknown>
}

export type WinConditionType =
  | 'killAll'
  | 'findLoot'
  | 'reachExit'
  | 'survive'
  | 'custom'

export interface WinCondition {
  type: WinConditionType
  lootId?: string
  exitX?: number
  exitY?: number
  rounds?: number
  description?: string
}

export interface DungeonDraft {
  id: string
  name: string
  width: number
  height: number
  tiles: TilePlacement[]
  entities: EntityPlacement[]
  playerStart: { x: number; y: number; slots: number } | null
  winCondition: WinCondition
}

export interface TravelNode {
  id: string
  dungeonId: string
  name: string
  x: number
  y: number
}

export interface TravelPath {
  id: string
  fromNodeId: string
  toNodeId: string
  oneWay: boolean
}

export interface CampaignMeta {
  title: string
  description: string
  publishingStatus: 'draft' | 'published'
}

export interface CampaignState {
  meta: CampaignMeta
  dungeons: DungeonDraft[]
  activeDungeonId: string | null
  travelNodes: TravelNode[]
  travelPaths: TravelPath[]
  activeTab: 'dungeon' | 'travel' | 'settings'
  selectedEntityId: string | null
  undoStack: CampaignSnapshot[]
  redoStack: CampaignSnapshot[]
}

export interface CampaignSnapshot {
  dungeons: DungeonDraft[]
  travelNodes: TravelNode[]
  travelPaths: TravelPath[]
}

export interface AssetDef {
  key: string
  label: string
  category: string
  imagePath: string
  thumbnailPath: string
  isFloor: boolean
  isEntity: boolean
}
