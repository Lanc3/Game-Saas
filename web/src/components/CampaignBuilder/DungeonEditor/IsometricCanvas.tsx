import { useCallback, useEffect, useRef, useState } from 'react'

import { useDroppable } from '@dnd-kit/core'
import { clsx } from 'clsx'

import { useCampaignStore } from '../campaignStore'
import type { DungeonDraft, EntityPlacement, TilePlacement } from '../types'

import { getAssetByKey, getOrientedImagePath } from './assetCatalog'

const TILE_W = 64
const TILE_H = 32

function toScreen(gx: number, gy: number): { sx: number; sy: number } {
  return {
    sx: (gx - gy) * (TILE_W / 2),
    sy: (gx + gy) * (TILE_H / 2),
  }
}

function toGrid(
  sx: number,
  sy: number
): { gx: number; gy: number } {
  const gx = Math.round(sx / TILE_W + sy / TILE_H)
  const gy = Math.round(sy / TILE_H - sx / TILE_W)
  return { gx, gy }
}

function GridCell({
  x,
  y,
  tile,
  entities,
  dungeon,
}: {
  x: number
  y: number
  tile?: TilePlacement
  entities: EntityPlacement[]
  dungeon: DungeonDraft
}) {
  const selectedEntityId = useCampaignStore((s) => s.selectedEntityId)
  const setSelectedEntity = useCampaignStore((s) => s.setSelectedEntity)

  const { sx, sy } = toScreen(x, y)
  const cellId = `cell-${x}-${y}`
  const { setNodeRef, isOver } = useDroppable({
    id: cellId,
    data: { x, y, type: 'grid-cell' },
  })

  const isPlayerStart =
    dungeon.playerStart?.x === x && dungeon.playerStart?.y === y

  return (
    <div
      ref={setNodeRef}
      className="absolute"
      style={{
        left: sx - TILE_W / 2,
        top: sy - TILE_H / 2,
        width: TILE_W,
        height: TILE_H,
        zIndex: x + y,
      }}
    >
      {/* Empty cell diamond outline */}
      {!tile && (
        <svg
          viewBox="0 0 64 32"
          className={clsx(
            'absolute inset-0 h-full w-full',
            isOver ? 'opacity-60' : 'opacity-20'
          )}
        >
          <polygon
            points="32,0 64,16 32,32 0,16"
            fill={isOver ? '#f59e0b' : '#475569'}
            stroke="#334155"
            strokeWidth="1"
          />
        </svg>
      )}

      {/* Tile image */}
      {tile && (
        <img
          src={getOrientedImagePath(tile.tileKey, tile.orientation)}
          alt={tile.tileKey}
          className="pointer-events-none absolute h-auto w-full"
          style={{
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            maxWidth: TILE_W + 16,
          }}
          draggable={false}
        />
      )}

      {/* Entities on this cell */}
      {entities.map((ent) => {
        const asset = getAssetByKey(ent.entityKey)
        const isSelected = selectedEntityId === ent.id
        return (
          <div
            key={ent.id}
            className={clsx(
              'absolute cursor-pointer',
              isSelected && 'brightness-125 drop-shadow-[0_0_6px_rgba(251,191,36,0.7)]'
            )}
            onClick={(e) => {
              e.stopPropagation()
              setSelectedEntity(isSelected ? null : ent.id)
            }}
            style={{
              zIndex: 100,
              bottom: 0,
              left: '50%',
              transform: 'translateX(-50%)',
              width: TILE_W + 16,
            }}
          >
            {asset?.imagePath ? (
              <img
                src={getOrientedImagePath(ent.entityKey, ent.orientation)}
                alt={ent.entityKey}
                className="pointer-events-none h-auto w-full object-contain"
                draggable={false}
              />
            ) : (
              <div className="flex h-full w-full items-end justify-center pb-1">
                <EntityMarker type={ent.type} />
              </div>
            )}
            {isSelected && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 rounded-full bg-amber-400" />
            )}
          </div>
        )
      })}

      {/* Player start marker */}
      {isPlayerStart && (
        <div
          className="absolute flex items-end justify-center"
          style={{
            zIndex: 101,
            bottom: TILE_H / 4,
            left: '50%',
            transform: 'translateX(-50%)',
          }}
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-green-500 shadow-lg shadow-green-500/50">
            <svg viewBox="0 0 20 20" fill="white" className="h-4 w-4">
              <path d="M10 2a6 6 0 00-6 6c0 4 6 10 6 10s6-6 6-10a6 6 0 00-6-6zm0 8a2 2 0 110-4 2 2 0 010 4z" />
            </svg>
          </div>
        </div>
      )}

      {/* Drop highlight */}
      {isOver && (
        <svg viewBox="0 0 64 32" className="absolute inset-0 h-full w-full">
          <polygon
            points="32,0 64,16 32,32 0,16"
            fill="#f59e0b"
            fillOpacity="0.3"
            stroke="#f59e0b"
            strokeWidth="2"
          />
        </svg>
      )}
    </div>
  )
}

function EntityMarker({ type }: { type: string }) {
  if (type === 'playerStart') {
    return (
      <div className="h-5 w-5 rounded-full bg-green-500 shadow-lg shadow-green-500/50" />
    )
  }
  if (type === 'light') {
    return (
      <div className="h-5 w-5 rounded-full bg-yellow-400 shadow-lg shadow-yellow-400/50" />
    )
  }
  if (type === 'winZone') {
    return (
      <div className="h-5 w-5 rounded-full bg-purple-500 shadow-lg shadow-purple-500/50" />
    )
  }
  if (type === 'enemy') {
    return (
      <div className="h-5 w-5 rounded-full bg-red-500 shadow-lg shadow-red-500/50" />
    )
  }
  return <div className="h-4 w-4 rounded bg-slate-400" />
}

const IsometricCanvas = () => {
  const dungeons = useCampaignStore((s) => s.dungeons)
  const activeDungeonId = useCampaignStore((s) => s.activeDungeonId)
  const setSelectedEntity = useCampaignStore((s) => s.setSelectedEntity)

  const dungeon = dungeons.find((d) => d.id === activeDungeonId)

  const containerRef = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const panStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 })

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    setZoom((z) => Math.max(0.25, Math.min(3, z - e.deltaY * 0.001)))
  }, [])

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
        e.preventDefault()
        setIsPanning(true)
        panStart.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y }
      }
    },
    [pan]
  )

  useEffect(() => {
    if (!isPanning) return
    const handleMove = (e: MouseEvent) => {
      setPan({
        x: panStart.current.panX + (e.clientX - panStart.current.x),
        y: panStart.current.panY + (e.clientY - panStart.current.y),
      })
    }
    const handleUp = () => setIsPanning(false)
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', handleUp)
    return () => {
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseup', handleUp)
    }
  }, [isPanning])

  if (!dungeon) {
    return (
      <div className="flex flex-1 items-center justify-center text-slate-500">
        <div className="text-center">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1} className="mx-auto mb-3 h-16 w-16 text-slate-600">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 12h.008v.008H12V12z" />
          </svg>
          <p className="text-sm font-medium">No dungeon selected</p>
          <p className="mt-1 text-xs text-slate-600">
            Create a dungeon using the toolbar above
          </p>
        </div>
      </div>
    )
  }

  const { width, height } = dungeon
  const offsetX = (height * TILE_W) / 2 + 100
  const offsetY = 50

  return (
    <div
      ref={containerRef}
      className={clsx(
        'relative flex-1 overflow-hidden bg-slate-950',
        isPanning ? 'cursor-grabbing' : 'cursor-default'
      )}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onClick={() => setSelectedEntity(null)}
    >
      {/* Zoom controls */}
      <div className="absolute right-3 top-3 z-50 flex flex-col gap-1">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(3, z + 0.25))}
          className="flex h-7 w-7 items-center justify-center rounded bg-slate-800 text-slate-300 hover:bg-slate-700"
        >
          +
        </button>
        <span className="text-center text-[10px] text-slate-500">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.25, z - 0.25))}
          className="flex h-7 w-7 items-center justify-center rounded bg-slate-800 text-slate-300 hover:bg-slate-700"
        >
          -
        </button>
        <button
          type="button"
          onClick={() => {
            setZoom(1)
            setPan({ x: 0, y: 0 })
          }}
          className="mt-1 flex h-7 w-7 items-center justify-center rounded bg-slate-800 text-[10px] text-slate-300 hover:bg-slate-700"
          title="Reset view"
        >
          R
        </button>
      </div>

      <div
        className="absolute"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: '0 0',
        }}
      >
        <div className="relative" style={{ left: offsetX, top: offsetY }}>
          {Array.from({ length: height }, (_, y) =>
            Array.from({ length: width }, (_, x) => {
              const tile = dungeon.tiles.find(
                (t) => t.x === x && t.y === y
              )
              const entities = dungeon.entities.filter(
                (e) => e.x === x && e.y === y
              )
              return (
                <GridCell
                  key={`${x}-${y}`}
                  x={x}
                  y={y}
                  tile={tile}
                  entities={entities}
                  dungeon={dungeon}
                />
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}

export { toGrid, TILE_W, TILE_H }
export default IsometricCanvas
