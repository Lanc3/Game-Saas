import { useCallback, useEffect, useRef, useState } from 'react'

import { clsx } from 'clsx'

import { getOrientedImagePath } from 'src/components/CampaignBuilder/DungeonEditor/assetCatalog'
import type {
  DungeonDraft,
  EntityPlacement,
  TilePlacement,
} from 'src/components/CampaignBuilder/types'

const TILE_W = 64
const TILE_H = 32

function toScreen(gx: number, gy: number) {
  return {
    sx: (gx - gy) * (TILE_W / 2),
    sy: (gx + gy) * (TILE_H / 2),
  }
}

const CHAR_BASE = '/images/dungeon-builder/Characters/Male'

const CLASS_VARIANT: Record<string, number> = {
  Fighter: 0, Warrior: 0, Bandit: 1, Guard: 2, Knight: 3,
  Cleric: 3, Rogue: 4, Sorcerer: 5, Wizard: 5, Brute: 6,
  Barbarian: 6, Assassin: 7, Ranger: 4, Paladin: 3, Bard: 5,
  Druid: 5, Monk: 7, Warlock: 6,
}

function variantForClass(c: string | undefined): number {
  return CLASS_VARIANT[c || ''] ?? 0
}

interface PlayerToken {
  id: string
  name: string
  gridX: number
  gridY: number
  charClass?: string
  hpCurrent?: number
  hpMax?: number
  isActive?: boolean
  animState?: 'idle' | 'run' | 'attack'
  animFrame?: number
  facingLeft?: boolean
}

function ViewTile({
  x,
  y,
  tile,
  entities,
  dungeon,
  playerTokens,
  onCellClick,
  highlightMode,
  highlightedCells,
  highlightedEntityId,
}: {
  x: number
  y: number
  tile?: TilePlacement
  entities: EntityPlacement[]
  dungeon: DungeonDraft
  playerTokens: PlayerToken[]
  onCellClick?: (x: number, y: number) => void
  highlightMode?: 'movement' | 'attack'
  highlightedCells?: Set<string>
  highlightedEntityId?: string | null
}) {
  const { sx, sy } = toScreen(x, y)
  const isPlayerStart =
    dungeon.playerStart?.x === x && dungeon.playerStart?.y === y
  const playersHere = playerTokens.filter(
    (p) => p.gridX === x && p.gridY === y
  )
  const isClickable = !!onCellClick && !!tile

  return (
    <div
      className={clsx('absolute', isClickable && 'cursor-pointer')}
      onClick={isClickable ? () => onCellClick(x, y) : undefined}
      style={{
        left: sx - TILE_W / 2,
        top: sy - TILE_H / 2,
        width: TILE_W,
        height: TILE_H,
        zIndex: x + y,
      }}
    >
      {/* Empty cell */}
      {!tile && (
        <svg viewBox="0 0 64 32" className="absolute inset-0 h-full w-full opacity-15">
          <polygon
            points="32,0 64,16 32,32 0,16"
            fill="#475569"
            stroke="#334155"
            strokeWidth="1"
          />
        </svg>
      )}

      {/* Action highlight overlay -- only for cells in the highlighted set */}
      {highlightMode && tile && highlightedCells?.has(`${x},${y}`) && (
        <svg
          viewBox="0 0 64 32"
          className="absolute inset-0 h-full w-full opacity-30 transition-opacity hover:opacity-50"
        >
          <polygon
            points="32,0 64,16 32,32 0,16"
            fill={highlightMode === 'attack' ? '#ef4444' : '#3b82f6'}
            stroke={highlightMode === 'attack' ? '#ef4444' : '#3b82f6'}
            strokeWidth="1"
          />
        </svg>
      )}

      {/* Floor tile */}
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

      {/* Entities */}
      {entities.map((ent) => {
        const isHighlighted = highlightedEntityId != null && ent.id === highlightedEntityId
        return (
          <div
            key={ent.id}
            className="absolute"
            style={{
              zIndex: 100,
              bottom: 0,
              left: '50%',
              transform: 'translateX(-50%)',
              width: TILE_W + 16,
            }}
          >
            {isHighlighted && (
              <div
                className="pointer-events-none absolute animate-pulse rounded-full"
                style={{
                  zIndex: 99,
                  bottom: '10%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: TILE_W * 0.8,
                  height: TILE_W * 0.4,
                  background: 'radial-gradient(ellipse, rgba(239,68,68,0.5) 0%, rgba(239,68,68,0.15) 60%, transparent 80%)',
                  boxShadow: '0 0 12px 4px rgba(239,68,68,0.4)',
                }}
              />
            )}
            {ent.entityKey && !ent.entityKey.startsWith('light') && !ent.entityKey.startsWith('win') ? (
              <img
                src={getOrientedImagePath(ent.entityKey, ent.orientation)}
                alt={ent.entityKey}
                className={clsx(
                  'pointer-events-none h-auto w-full object-contain',
                  isHighlighted && 'drop-shadow-[0_0_8px_rgba(239,68,68,0.7)]'
                )}
                draggable={false}
              />
            ) : (
              <div className="flex h-full w-full items-end justify-center pb-1">
                <EntityMarker type={ent.type} />
              </div>
            )}
          </div>
        )
      })}

      {/* Player start */}
      {isPlayerStart && playersHere.length === 0 && (
        <div
          className="absolute flex items-end justify-center"
          style={{ zIndex: 101, bottom: TILE_H / 4, left: '50%', transform: 'translateX(-50%)' }}
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500/50 shadow-lg shadow-green-500/30">
            <svg viewBox="0 0 20 20" fill="white" className="h-3.5 w-3.5 opacity-80">
              <path d="M10 2a6 6 0 00-6 6c0 4 6 10 6 10s6-6 6-10a6 6 0 00-6-6zm0 8a2 2 0 110-4 2 2 0 010 4z" />
            </svg>
          </div>
        </div>
      )}

      {/* Player tokens */}
      {playersHere.map((player, idx) => {
        const variant = variantForClass(player.charClass)
        const anim = player.animState ?? 'idle'
        const frame = player.animFrame ?? 0
        let spriteFile: string
        if (anim === 'run') {
          spriteFile = `Male_${variant}_Run${frame % 10}.png`
        } else if (anim === 'attack') {
          spriteFile = `Male_${variant}_Pickup${frame % 10}.png`
        } else {
          spriteFile = `Male_${variant}_Idle0.png`
        }
        const spriteSrc = `${CHAR_BASE}/${spriteFile}`

        return (
          <div
            key={player.id}
            className="absolute flex flex-col items-center"
            style={{
              zIndex: 200 + idx,
              bottom: TILE_H / 4 + idx * 4,
              left: '50%',
              transform: 'translateX(-50%)',
            }}
          >
            <span className="mb-1 whitespace-nowrap rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
              {player.name}
            </span>
            <div className="relative">
              {player.isActive && (
                <div className="absolute -inset-1 animate-pulse rounded-full bg-amber-400/30" />
              )}
              <img
                src={spriteSrc}
                alt={player.name}
                className="pointer-events-none h-20 w-auto object-contain"
                style={{
                  transform: player.facingLeft ? 'scaleX(-1)' : undefined,
                  imageRendering: 'pixelated',
                }}
                draggable={false}
              />
            </div>
            {player.hpMax != null && player.hpCurrent != null && (
              <div className="mt-1 h-1.5 w-10 rounded-full bg-slate-700">
                <div
                  className={clsx(
                    'h-full rounded-full',
                    (player.hpCurrent / player.hpMax) > 0.5
                      ? 'bg-green-500'
                      : (player.hpCurrent / player.hpMax) > 0.25
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                  )}
                  style={{ width: `${Math.max(0, (player.hpCurrent / player.hpMax) * 100)}%` }}
                />
              </div>
            )}
          </div>
        )
      })}

      {/* Light glow effect */}
      {entities
        .filter((e) => e.type === 'light')
        .map((light) => {
          const radius = (light.properties.radius as number) ?? 3
          const color = (light.properties.color as string) ?? '#fbbf24'
          return (
            <div
              key={`glow-${light.id}`}
              className="pointer-events-none absolute rounded-full"
              style={{
                zIndex: 50,
                width: radius * TILE_W,
                height: radius * TILE_H,
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                background: `radial-gradient(ellipse, ${color}15 0%, transparent 70%)`,
              }}
            />
          )
        })}
    </div>
  )
}

function EntityMarker({ type }: { type: string }) {
  if (type === 'light') {
    return <div className="h-4 w-4 rounded-full bg-yellow-400/70 shadow-lg shadow-yellow-400/40" />
  }
  if (type === 'winZone') {
    return <div className="h-4 w-4 rounded-full bg-purple-500/70 shadow-lg shadow-purple-500/40" />
  }
  if (type === 'enemy') {
    return <div className="h-4 w-4 rounded-full bg-red-500/70 shadow-lg shadow-red-500/40" />
  }
  return <div className="h-3 w-3 rounded bg-slate-400/50" />
}

interface AnimatingToken {
  id: string
  screenX: number
  screenY: number
  charClass?: string
  name: string
  animFrame: number
  facingLeft: boolean
  hpCurrent?: number
  hpMax?: number
}

interface IsometricDungeonViewProps {
  dungeon: DungeonDraft
  playerTokens?: PlayerToken[]
  activePlayerId?: string | null
  highlightedEntityId?: string | null
  className?: string
  onCellClick?: (x: number, y: number) => void
  highlightMode?: 'movement' | 'attack'
  highlightedCells?: Set<string>
  animatingTokens?: AnimatingToken[]
}

const IsometricDungeonView = ({
  dungeon,
  playerTokens = [],
  activePlayerId,
  highlightedEntityId,
  className,
  onCellClick,
  highlightMode,
  highlightedCells,
  animatingTokens = [],
}: IsometricDungeonViewProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const panStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 })

  const animatingIds = new Set(animatingTokens.map((a) => a.id))

  const tokens = playerTokens
    .filter((t) => !animatingIds.has(t.id))
    .map((t) => ({
      ...t,
      isActive: activePlayerId ? t.id === activePlayerId : t.isActive,
    }))

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    setZoom((z) => Math.max(0.25, Math.min(3, z - e.deltaY * 0.001)))
  }, [])

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button === 1 || (e.button === 0 && e.shiftKey) || e.button === 0) {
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

  const { width, height } = dungeon
  const offsetX = (height * TILE_W) / 2 + 100
  const offsetY = 50

  return (
    <div
      ref={containerRef}
      className={clsx(
        'relative overflow-hidden bg-slate-950',
        isPanning ? 'cursor-grabbing' : 'cursor-grab',
        className
      )}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
    >
      {/* Zoom controls */}
      <div className="absolute right-2 top-2 z-50 flex flex-col gap-1">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(3, z + 0.25))}
          className="flex h-6 w-6 items-center justify-center rounded bg-slate-800/80 text-xs text-slate-300 hover:bg-slate-700"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.25, z - 0.25))}
          className="flex h-6 w-6 items-center justify-center rounded bg-slate-800/80 text-xs text-slate-300 hover:bg-slate-700"
        >
          -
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
              const tile = dungeon.tiles.find((t) => t.x === x && t.y === y)
              const entities = dungeon.entities.filter(
                (e) => e.x === x && e.y === y
              )
              return (
                <ViewTile
                  key={`${x}-${y}`}
                  x={x}
                  y={y}
                  tile={tile}
                  entities={entities}
                  dungeon={dungeon}
                  playerTokens={tokens}
                  onCellClick={onCellClick}
                  highlightMode={highlightMode}
                  highlightedCells={highlightedCells}
                  highlightedEntityId={highlightedEntityId}
                />
              )
            })
          )}

          {/* Animation overlay layer -- tokens moving along a path */}
          {animatingTokens.map((at) => {
            const variant = variantForClass(at.charClass)
            const spriteFile = `Male_${variant}_Run${at.animFrame % 10}.png`
            const spriteSrc = `${CHAR_BASE}/${spriteFile}`
            return (
              <div
                key={`anim-${at.id}`}
                className="pointer-events-none absolute"
                style={{
                  left: at.screenX - TILE_W / 2,
                  top: at.screenY - TILE_H / 2,
                  width: TILE_W,
                  height: TILE_H,
                  zIndex: 1000,
                }}
              >
                <div
                  className="absolute flex flex-col items-center"
                  style={{
                    bottom: TILE_H / 4,
                    left: '50%',
                    transform: 'translateX(-50%)',
                  }}
                >
                  <span className="mb-1 whitespace-nowrap rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
                    {at.name}
                  </span>
                  <img
                    src={spriteSrc}
                    alt={at.name}
                    className="pointer-events-none h-20 w-auto object-contain"
                    style={{
                      transform: at.facingLeft ? 'scaleX(-1)' : undefined,
                      imageRendering: 'pixelated',
                    }}
                    draggable={false}
                  />
                  {at.hpMax != null && at.hpCurrent != null && (
                    <div className="mt-1 h-1.5 w-10 rounded-full bg-slate-700">
                      <div
                        className={clsx(
                          'h-full rounded-full',
                          (at.hpCurrent / at.hpMax) > 0.5
                            ? 'bg-green-500'
                            : (at.hpCurrent / at.hpMax) > 0.25
                              ? 'bg-yellow-500'
                              : 'bg-red-500'
                        )}
                        style={{ width: `${Math.max(0, (at.hpCurrent / at.hpMax) * 100)}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export type { PlayerToken as DungeonPlayerToken, AnimatingToken }
export default IsometricDungeonView
