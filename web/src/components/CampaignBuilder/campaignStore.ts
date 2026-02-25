import { v4 as uuid } from 'uuid'
import { create } from 'zustand'

import type {
  CampaignMeta,
  CampaignSnapshot,
  CampaignState,
  DungeonDraft,
  EntityPlacement,
  Orientation,
  TilePlacement,
  TravelNode,
  TravelPath,
  WinCondition,
} from './types'

function createEmptyDungeon(name: string): DungeonDraft {
  return {
    id: uuid(),
    name,
    width: 10,
    height: 10,
    tiles: [],
    entities: [],
    playerStart: null,
    winCondition: { type: 'killAll' },
  }
}

function takeSnapshot(state: CampaignState): CampaignSnapshot {
  return {
    dungeons: JSON.parse(JSON.stringify(state.dungeons)),
    travelNodes: JSON.parse(JSON.stringify(state.travelNodes)),
    travelPaths: JSON.parse(JSON.stringify(state.travelPaths)),
  }
}

interface CampaignActions {
  setActiveTab: (tab: CampaignState['activeTab']) => void

  // Dungeon CRUD
  addDungeon: (name: string) => void
  removeDungeon: (id: string) => void
  setActiveDungeon: (id: string) => void
  updateDungeonName: (id: string, name: string) => void
  updateDungeonSize: (id: string, width: number, height: number) => void

  // Tile operations
  placeTile: (
    dungeonId: string,
    x: number,
    y: number,
    tileKey: string,
    orientation: Orientation
  ) => void
  removeTile: (dungeonId: string, x: number, y: number) => void

  // Entity operations
  placeEntity: (dungeonId: string, entity: EntityPlacement) => void
  removeEntity: (dungeonId: string, entityId: string) => void
  updateEntity: (
    dungeonId: string,
    entityId: string,
    updates: Partial<EntityPlacement>
  ) => void
  setSelectedEntity: (entityId: string | null) => void

  // Player start
  setPlayerStart: (
    dungeonId: string,
    pos: { x: number; y: number; slots: number } | null
  ) => void

  // Win condition
  setWinCondition: (dungeonId: string, wc: WinCondition) => void

  // Travel map
  addTravelNode: (dungeonId: string, x: number, y: number) => void
  removeTravelNode: (nodeId: string) => void
  moveTravelNode: (nodeId: string, x: number, y: number) => void
  addTravelPath: (fromId: string, toId: string) => void
  removeTravelPath: (pathId: string) => void
  togglePathDirection: (pathId: string) => void

  // Campaign meta
  updateMeta: (meta: Partial<CampaignMeta>) => void

  // Undo / Redo
  pushUndo: () => void
  undo: () => void
  redo: () => void

  // Clear all
  clearDungeon: (dungeonId: string) => void

  // Serialization
  exportJson: () => string
  importJson: (json: string) => void

  // Reset
  reset: () => void
}

export type CampaignStore = CampaignState & CampaignActions

const initialState: CampaignState = {
  meta: { title: '', description: '', publishingStatus: 'draft' },
  dungeons: [],
  activeDungeonId: null,
  travelNodes: [],
  travelPaths: [],
  activeTab: 'dungeon',
  selectedEntityId: null,
  undoStack: [],
  redoStack: [],
}

export const useCampaignStore = create<CampaignStore>((set, get) => ({
  ...initialState,

  setActiveTab: (tab) => set({ activeTab: tab }),

  addDungeon: (name) => {
    const dungeon = createEmptyDungeon(name)
    set((s) => ({
      dungeons: [...s.dungeons, dungeon],
      activeDungeonId: dungeon.id,
    }))
  },

  removeDungeon: (id) =>
    set((s) => ({
      dungeons: s.dungeons.filter((d) => d.id !== id),
      activeDungeonId:
        s.activeDungeonId === id
          ? s.dungeons.find((d) => d.id !== id)?.id ?? null
          : s.activeDungeonId,
      travelNodes: s.travelNodes.filter((n) => n.dungeonId !== id),
      travelPaths: s.travelPaths.filter((p) => {
        const fromNode = s.travelNodes.find((n) => n.id === p.fromNodeId)
        const toNode = s.travelNodes.find((n) => n.id === p.toNodeId)
        return fromNode?.dungeonId !== id && toNode?.dungeonId !== id
      }),
    })),

  setActiveDungeon: (id) => set({ activeDungeonId: id, selectedEntityId: null }),

  updateDungeonName: (id, name) =>
    set((s) => ({
      dungeons: s.dungeons.map((d) => (d.id === id ? { ...d, name } : d)),
      travelNodes: s.travelNodes.map((n) =>
        n.dungeonId === id ? { ...n, name } : n
      ),
    })),

  updateDungeonSize: (id, width, height) =>
    set((s) => ({
      dungeons: s.dungeons.map((d) =>
        d.id === id ? { ...d, width, height } : d
      ),
    })),

  placeTile: (dungeonId, x, y, tileKey, orientation) =>
    set((s) => ({
      dungeons: s.dungeons.map((d) => {
        if (d.id !== dungeonId) return d
        const existing = d.tiles.findIndex((t) => t.x === x && t.y === y)
        const tile: TilePlacement = { x, y, tileKey, orientation }
        const tiles =
          existing >= 0
            ? d.tiles.map((t, i) => (i === existing ? tile : t))
            : [...d.tiles, tile]
        return { ...d, tiles }
      }),
    })),

  removeTile: (dungeonId, x, y) =>
    set((s) => ({
      dungeons: s.dungeons.map((d) =>
        d.id === dungeonId
          ? { ...d, tiles: d.tiles.filter((t) => !(t.x === x && t.y === y)) }
          : d
      ),
    })),

  placeEntity: (dungeonId, entity) =>
    set((s) => ({
      dungeons: s.dungeons.map((d) =>
        d.id === dungeonId
          ? { ...d, entities: [...d.entities, entity] }
          : d
      ),
    })),

  removeEntity: (dungeonId, entityId) =>
    set((s) => ({
      dungeons: s.dungeons.map((d) =>
        d.id === dungeonId
          ? { ...d, entities: d.entities.filter((e) => e.id !== entityId) }
          : d
      ),
      selectedEntityId:
        s.selectedEntityId === entityId ? null : s.selectedEntityId,
    })),

  updateEntity: (dungeonId, entityId, updates) =>
    set((s) => ({
      dungeons: s.dungeons.map((d) =>
        d.id === dungeonId
          ? {
              ...d,
              entities: d.entities.map((e) =>
                e.id === entityId ? { ...e, ...updates } : e
              ),
            }
          : d
      ),
    })),

  setSelectedEntity: (entityId) => set({ selectedEntityId: entityId }),

  setPlayerStart: (dungeonId, pos) =>
    set((s) => ({
      dungeons: s.dungeons.map((d) =>
        d.id === dungeonId ? { ...d, playerStart: pos } : d
      ),
    })),

  setWinCondition: (dungeonId, wc) =>
    set((s) => ({
      dungeons: s.dungeons.map((d) =>
        d.id === dungeonId ? { ...d, winCondition: wc } : d
      ),
    })),

  addTravelNode: (dungeonId, x, y) => {
    const dungeon = get().dungeons.find((d) => d.id === dungeonId)
    if (!dungeon) return
    const existing = get().travelNodes.find((n) => n.dungeonId === dungeonId)
    if (existing) return
    set((s) => ({
      travelNodes: [
        ...s.travelNodes,
        { id: uuid(), dungeonId, name: dungeon.name, x, y },
      ],
    }))
  },

  removeTravelNode: (nodeId) =>
    set((s) => ({
      travelNodes: s.travelNodes.filter((n) => n.id !== nodeId),
      travelPaths: s.travelPaths.filter(
        (p) => p.fromNodeId !== nodeId && p.toNodeId !== nodeId
      ),
    })),

  moveTravelNode: (nodeId, x, y) =>
    set((s) => ({
      travelNodes: s.travelNodes.map((n) =>
        n.id === nodeId ? { ...n, x, y } : n
      ),
    })),

  addTravelPath: (fromId, toId) => {
    if (fromId === toId) return
    const exists = get().travelPaths.some(
      (p) =>
        (p.fromNodeId === fromId && p.toNodeId === toId) ||
        (p.fromNodeId === toId && p.toNodeId === fromId)
    )
    if (exists) return
    set((s) => ({
      travelPaths: [
        ...s.travelPaths,
        { id: uuid(), fromNodeId: fromId, toNodeId: toId, oneWay: false },
      ],
    }))
  },

  removeTravelPath: (pathId) =>
    set((s) => ({
      travelPaths: s.travelPaths.filter((p) => p.id !== pathId),
    })),

  togglePathDirection: (pathId) =>
    set((s) => ({
      travelPaths: s.travelPaths.map((p) =>
        p.id === pathId ? { ...p, oneWay: !p.oneWay } : p
      ),
    })),

  updateMeta: (meta) =>
    set((s) => ({ meta: { ...s.meta, ...meta } })),

  pushUndo: () =>
    set((s) => ({
      undoStack: [...s.undoStack.slice(-30), takeSnapshot(s)],
      redoStack: [],
    })),

  undo: () => {
    const { undoStack } = get()
    if (undoStack.length === 0) return
    const snapshot = undoStack[undoStack.length - 1]
    set((s) => ({
      undoStack: s.undoStack.slice(0, -1),
      redoStack: [...s.redoStack, takeSnapshot(s)],
      dungeons: snapshot.dungeons,
      travelNodes: snapshot.travelNodes,
      travelPaths: snapshot.travelPaths,
    }))
  },

  redo: () => {
    const { redoStack } = get()
    if (redoStack.length === 0) return
    const snapshot = redoStack[redoStack.length - 1]
    set((s) => ({
      redoStack: s.redoStack.slice(0, -1),
      undoStack: [...s.undoStack, takeSnapshot(s)],
      dungeons: snapshot.dungeons,
      travelNodes: snapshot.travelNodes,
      travelPaths: snapshot.travelPaths,
    }))
  },

  clearDungeon: (dungeonId) =>
    set((s) => ({
      dungeons: s.dungeons.map((d) =>
        d.id === dungeonId
          ? { ...d, tiles: [], entities: [], playerStart: null }
          : d
      ),
    })),

  exportJson: () => {
    const s = get()
    return JSON.stringify(
      {
        _builderVersion: 2,
        meta: s.meta,
        dungeons: s.dungeons,
        travelNodes: s.travelNodes,
        travelPaths: s.travelPaths,
      },
      null,
      2
    )
  },

  importJson: (json) => {
    try {
      const data = JSON.parse(json)

      if (data._builderVersion || data.meta) {
        // New builder format
        set({
          meta: data.meta ?? initialState.meta,
          dungeons: data.dungeons ?? [],
          travelNodes: data.travelNodes ?? [],
          travelPaths: data.travelPaths ?? [],
          activeDungeonId: data.dungeons?.[0]?.id ?? null,
          selectedEntityId: null,
          undoStack: [],
          redoStack: [],
        })
      } else if (data.campaignId) {
        // Legacy canonical JSON format — convert what we can
        const dungeons: DungeonDraft[] = (data.dungeons ?? []).map(
          (d: Record<string, unknown>, i: number) => ({
            id: (d.key as string) || uuid(),
            name: (d.name as string) || `Dungeon ${i + 1}`,
            width: (d.width as number) || 10,
            height: (d.height as number) || 10,
            tiles: [],
            entities: [],
            playerStart: null,
            winCondition: { type: 'killAll' as const },
          })
        )
        set({
          meta: {
            title: (data.title as string) ?? '',
            description: (data.description as string) ?? '',
            publishingStatus: 'draft',
          },
          dungeons,
          travelNodes: [],
          travelPaths: [],
          activeDungeonId: dungeons[0]?.id ?? null,
          selectedEntityId: null,
          undoStack: [],
          redoStack: [],
        })
      } else {
        console.warn('Unknown campaign JSON format')
      }
    } catch (err) {
      console.error('Failed to import campaign JSON', err)
    }
  },

  reset: () => set({ ...initialState }),
}))
