import { useCallback, useEffect } from 'react'

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import { useState } from 'react'
import { v4 as uuid } from 'uuid'

import { useCampaignStore } from '../campaignStore'
import type { AssetDef } from '../types'

import { getAssetByKey } from './assetCatalog'
import AssetPalette from './AssetPalette'
import DungeonToolbar from './DungeonToolbar'
import IsometricCanvas from './IsometricCanvas'
import PropertiesPanel from './PropertiesPanel'

const DungeonEditor = () => {
  const placeTile = useCampaignStore((s) => s.placeTile)
  const placeEntity = useCampaignStore((s) => s.placeEntity)
  const setPlayerStart = useCampaignStore((s) => s.setPlayerStart)
  const activeDungeonId = useCampaignStore((s) => s.activeDungeonId)
  const pushUndo = useCampaignStore((s) => s.pushUndo)
  const undo = useCampaignStore((s) => s.undo)
  const redo = useCampaignStore((s) => s.redo)
  const removeEntity = useCampaignStore((s) => s.removeEntity)
  const selectedEntityId = useCampaignStore((s) => s.selectedEntityId)
  const setSelectedEntity = useCampaignStore((s) => s.setSelectedEntity)

  const [draggedAsset, setDraggedAsset] = useState<AssetDef | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  )

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const { asset } = event.active.data.current as { asset: AssetDef }
    setDraggedAsset(asset)
  }, [])

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setDraggedAsset(null)
      if (!event.over || !activeDungeonId) return

      const { asset } = event.active.data.current as { asset: AssetDef }
      const cellData = event.over.data.current as {
        x: number
        y: number
        type: string
      }
      if (cellData?.type !== 'grid-cell') return

      const { x, y } = cellData

      pushUndo()

      if (asset.key === 'playerStart') {
        setPlayerStart(activeDungeonId, { x, y, slots: 4 })
        return
      }

      if (asset.isFloor) {
        placeTile(activeDungeonId, x, y, asset.key, 'S')
      } else {
        const entityType = asset.category === 'Enemies'
          ? 'enemy'
          : asset.key === 'lightSource'
            ? 'light'
            : asset.key === 'winZone'
              ? 'winZone'
              : 'prop'

        placeEntity(activeDungeonId, {
          id: uuid(),
          x,
          y,
          type: entityType as 'enemy' | 'light' | 'prop' | 'playerStart' | 'winZone',
          entityKey: asset.key,
          orientation: 'S',
          properties:
            entityType === 'enemy'
              ? { name: asset.label, cr: '1/4', behavior: 'patrol', aggroRange: 3 }
              : entityType === 'light'
                ? { radius: 3, color: '#fbbf24', intensity: 0.8 }
                : {},
        })
      }
    },
    [activeDungeonId, placeTile, placeEntity, setPlayerStart, pushUndo]
  )

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'z') {
        e.preventDefault()
        undo()
      }
      if (e.ctrlKey && e.key === 'y') {
        e.preventDefault()
        redo()
      }
      if (
        (e.key === 'Delete' || e.key === 'Backspace') &&
        selectedEntityId &&
        activeDungeonId
      ) {
        e.preventDefault()
        pushUndo()
        removeEntity(activeDungeonId, selectedEntityId)
        setSelectedEntity(null)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [undo, redo, selectedEntityId, activeDungeonId, removeEntity, setSelectedEntity, pushUndo])

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-full flex-col">
        <DungeonToolbar />
        <div className="flex flex-1 overflow-hidden">
          <AssetPalette />
          <IsometricCanvas />
          <PropertiesPanel />
        </div>
      </div>

      <DragOverlay dropAnimation={null}>
        {draggedAsset && (
          <div className="flex h-16 w-16 items-center justify-center rounded-lg border-2 border-amber-400 bg-slate-800/90 shadow-xl">
            {draggedAsset.thumbnailPath ? (
              <img
                src={draggedAsset.thumbnailPath}
                alt={draggedAsset.label}
                className="h-14 w-14 object-contain"
              />
            ) : (
              <span className="text-xs font-medium text-amber-300">
                {draggedAsset.label}
              </span>
            )}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}

export default DungeonEditor
