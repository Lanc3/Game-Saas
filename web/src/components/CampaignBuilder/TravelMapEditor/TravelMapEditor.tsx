import { useCallback, useEffect, useRef, useState } from 'react'

import { clsx } from 'clsx'

import { useCampaignStore } from '../campaignStore'
import type { TravelNode } from '../types'

const NODE_SIZE = 120
const CANVAS_W = 2000
const CANVAS_H = 1500

const TravelMapEditor = () => {
  const dungeons = useCampaignStore((s) => s.dungeons)
  const travelNodes = useCampaignStore((s) => s.travelNodes)
  const travelPaths = useCampaignStore((s) => s.travelPaths)
  const addTravelNode = useCampaignStore((s) => s.addTravelNode)
  const removeTravelNode = useCampaignStore((s) => s.removeTravelNode)
  const moveTravelNode = useCampaignStore((s) => s.moveTravelNode)
  const addTravelPath = useCampaignStore((s) => s.addTravelPath)
  const removeTravelPath = useCampaignStore((s) => s.removeTravelPath)
  const togglePathDirection = useCampaignStore((s) => s.togglePathDirection)
  const pushUndo = useCampaignStore((s) => s.pushUndo)

  const [draggingNode, setDraggingNode] = useState<string | null>(null)
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const panStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 })
  const canvasRef = useRef<HTMLDivElement>(null)
  const dragOffset = useRef({ x: 0, y: 0 })

  const unplacedDungeons = dungeons.filter(
    (d) => !travelNodes.some((n) => n.dungeonId === d.id)
  )

  const getNodeCenter = (node: TravelNode) => ({
    cx: node.x + NODE_SIZE / 2,
    cy: node.y + NODE_SIZE / 2,
  })

  // Dungeon list panel: drag to place on canvas
  const handleDragDungeonToCanvas = useCallback(
    (dungeonId: string, e: React.DragEvent) => {
      if (!canvasRef.current) return
      const rect = canvasRef.current.getBoundingClientRect()
      const x = (e.clientX - rect.left - pan.x) - NODE_SIZE / 2
      const y = (e.clientY - rect.top - pan.y) - NODE_SIZE / 2
      pushUndo()
      addTravelNode(dungeonId, Math.max(0, x), Math.max(0, y))
    },
    [addTravelNode, pushUndo, pan]
  )

  // Node dragging
  const handleNodeMouseDown = useCallback(
    (nodeId: string, e: React.MouseEvent) => {
      if (e.button !== 0) return
      e.stopPropagation()
      const node = travelNodes.find((n) => n.id === nodeId)
      if (!node) return
      dragOffset.current = {
        x: e.clientX - node.x - pan.x,
        y: e.clientY - node.y - pan.y,
      }
      setDraggingNode(nodeId)
    },
    [travelNodes, pan]
  )

  useEffect(() => {
    if (!draggingNode) return
    const handleMove = (e: MouseEvent) => {
      const x = e.clientX - dragOffset.current.x - pan.x
      const y = e.clientY - dragOffset.current.y - pan.y
      moveTravelNode(draggingNode, Math.max(0, x), Math.max(0, y))
    }
    const handleUp = () => setDraggingNode(null)
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', handleUp)
    return () => {
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseup', handleUp)
    }
  }, [draggingNode, moveTravelNode, pan])

  // Canvas panning
  const handleCanvasMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
        setIsPanning(true)
        panStart.current = {
          x: e.clientX,
          y: e.clientY,
          panX: pan.x,
          panY: pan.y,
        }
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

  // Connection mouse tracking
  useEffect(() => {
    if (!connectingFrom) return
    const handleMove = (e: MouseEvent) => {
      if (!canvasRef.current) return
      const rect = canvasRef.current.getBoundingClientRect()
      setMousePos({
        x: e.clientX - rect.left - pan.x,
        y: e.clientY - rect.top - pan.y,
      })
    }
    const handleUp = () => setConnectingFrom(null)
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', handleUp)
    return () => {
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseup', handleUp)
    }
  }, [connectingFrom, pan])

  const handleConnectEnd = useCallback(
    (toNodeId: string) => {
      if (connectingFrom && connectingFrom !== toNodeId) {
        pushUndo()
        addTravelPath(connectingFrom, toNodeId)
      }
      setConnectingFrom(null)
    },
    [connectingFrom, addTravelPath, pushUndo]
  )

  return (
    <div className="flex h-full">
      {/* Dungeon list sidebar */}
      <div className="flex w-56 flex-shrink-0 flex-col border-r border-slate-700 bg-slate-900">
        <div className="border-b border-slate-700 px-3 py-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Dungeons
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {dungeons.length === 0 && (
            <p className="px-2 py-4 text-center text-[10px] text-slate-600">
              Create dungeons in the Dungeon tab first
            </p>
          )}

          {/* Already placed */}
          {travelNodes.length > 0 && (
            <div className="mb-3">
              <span className="mb-1 block text-[10px] font-medium uppercase text-slate-600">
                On Map
              </span>
              {travelNodes.map((node) => (
                <div
                  key={node.id}
                  className="mb-1 flex items-center justify-between rounded bg-slate-800 px-2 py-1.5"
                >
                  <span className="text-xs text-amber-300">{node.name}</span>
                  <button
                    type="button"
                    onClick={() => {
                      pushUndo()
                      removeTravelNode(node.id)
                    }}
                    className="text-slate-500 hover:text-red-400"
                    title="Remove from map"
                  >
                    <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
                      <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Unplaced */}
          {unplacedDungeons.length > 0 && (
            <div>
              <span className="mb-1 block text-[10px] font-medium uppercase text-slate-600">
                Drag to Map
              </span>
              {unplacedDungeons.map((d) => (
                <div
                  key={d.id}
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData('dungeonId', d.id)
                  }
                  className="mb-1 cursor-grab rounded border border-dashed border-slate-600 bg-slate-800/50 px-2 py-1.5 text-xs text-slate-300 hover:border-amber-500 hover:text-amber-300 active:cursor-grabbing"
                >
                  {d.name}
                  <span className="ml-1 text-[10px] text-slate-600">
                    {d.width}&times;{d.height}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Path list */}
        {travelPaths.length > 0 && (
          <div className="border-t border-slate-700 p-2">
            <span className="mb-1 block text-[10px] font-medium uppercase text-slate-600">
              Paths
            </span>
            {travelPaths.map((path) => {
              const from = travelNodes.find((n) => n.id === path.fromNodeId)
              const to = travelNodes.find((n) => n.id === path.toNodeId)
              return (
                <div
                  key={path.id}
                  className="mb-1 flex items-center gap-1 text-[10px] text-slate-400"
                >
                  <span className="truncate">{from?.name}</span>
                  <button
                    type="button"
                    onClick={() => togglePathDirection(path.id)}
                    className="flex-shrink-0 hover:text-amber-400"
                    title={path.oneWay ? 'One-way' : 'Two-way'}
                  >
                    {path.oneWay ? '→' : '↔'}
                  </button>
                  <span className="truncate">{to?.name}</span>
                  <button
                    type="button"
                    onClick={() => {
                      pushUndo()
                      removeTravelPath(path.id)
                    }}
                    className="ml-auto flex-shrink-0 text-slate-600 hover:text-red-400"
                  >
                    &times;
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Canvas area */}
      <div
        ref={canvasRef}
        className={clsx(
          'relative flex-1 overflow-hidden bg-slate-950',
          isPanning ? 'cursor-grabbing' : 'cursor-default'
        )}
        onMouseDown={handleCanvasMouseDown}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          const dungeonId = e.dataTransfer.getData('dungeonId')
          if (dungeonId) handleDragDungeonToCanvas(dungeonId, e)
        }}
      >
        {/* Grid dots background */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle, #475569 1px, transparent 1px)',
            backgroundSize: '30px 30px',
            transform: `translate(${pan.x}px, ${pan.y}px)`,
          }}
        />

        <div
          className="absolute"
          style={{
            width: CANVAS_W,
            height: CANVAS_H,
            transform: `translate(${pan.x}px, ${pan.y}px)`,
          }}
        >
          {/* SVG paths */}
          <svg
            className="pointer-events-none absolute inset-0"
            width={CANVAS_W}
            height={CANVAS_H}
          >
            {travelPaths.map((path) => {
              const from = travelNodes.find((n) => n.id === path.fromNodeId)
              const to = travelNodes.find((n) => n.id === path.toNodeId)
              if (!from || !to) return null
              const f = getNodeCenter(from)
              const t = getNodeCenter(to)
              return (
                <g key={path.id}>
                  <line
                    x1={f.cx}
                    y1={f.cy}
                    x2={t.cx}
                    y2={t.cy}
                    stroke="#f59e0b"
                    strokeWidth={3}
                    strokeOpacity={0.6}
                  />
                  {path.oneWay && (
                    <polygon
                      points={arrowHead(f.cx, f.cy, t.cx, t.cy)}
                      fill="#f59e0b"
                      fillOpacity={0.8}
                    />
                  )}
                </g>
              )
            })}

            {/* Active connection line */}
            {connectingFrom && (() => {
              const from = travelNodes.find((n) => n.id === connectingFrom)
              if (!from) return null
              const f = getNodeCenter(from)
              return (
                <line
                  x1={f.cx}
                  y1={f.cy}
                  x2={mousePos.x}
                  y2={mousePos.y}
                  stroke="#f59e0b"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                  strokeOpacity={0.5}
                />
              )
            })()}
          </svg>

          {/* Nodes */}
          {travelNodes.map((node) => {
            const dungeon = dungeons.find((d) => d.id === node.dungeonId)
            return (
              <div
                key={node.id}
                className={clsx(
                  'absolute flex flex-col items-center justify-center rounded-xl border-2 bg-slate-800/90 shadow-lg transition-shadow',
                  draggingNode === node.id
                    ? 'border-amber-400 shadow-amber-400/20'
                    : 'border-slate-600 hover:border-amber-500'
                )}
                style={{
                  left: node.x,
                  top: node.y,
                  width: NODE_SIZE,
                  height: NODE_SIZE,
                }}
                onMouseDown={(e) => handleNodeMouseDown(node.id, e)}
                onMouseUp={() => handleConnectEnd(node.id)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="mb-1 h-8 w-8 text-amber-400">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                </svg>
                <span className="max-w-full truncate px-1 text-xs font-medium text-slate-200">
                  {node.name}
                </span>
                {dungeon && (
                  <span className="text-[9px] text-slate-500">
                    {dungeon.tiles.length} tiles
                  </span>
                )}
                {/* Connect handle */}
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.stopPropagation()
                    setConnectingFrom(node.id)
                    if (canvasRef.current) {
                      const rect = canvasRef.current.getBoundingClientRect()
                      setMousePos({
                        x: e.clientX - rect.left - pan.x,
                        y: e.clientY - rect.top - pan.y,
                      })
                    }
                  }}
                  className="absolute -right-2 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full border border-slate-500 bg-slate-700 text-[10px] text-slate-400 hover:border-amber-400 hover:text-amber-400"
                  title="Drag to connect"
                >
                  ●
                </button>
              </div>
            )
          })}
        </div>

        {/* Empty state */}
        {travelNodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-slate-600">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1} className="mx-auto mb-2 h-12 w-12">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z" />
              </svg>
              <p className="text-sm font-medium">Drag dungeons from the list onto the map</p>
              <p className="mt-1 text-xs">Then connect them by dragging between nodes</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function arrowHead(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): string {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const size = 12
  const tipX = x2 - Math.cos(angle) * (NODE_SIZE / 2)
  const tipY = y2 - Math.sin(angle) * (NODE_SIZE / 2)
  const p1x = tipX - size * Math.cos(angle - Math.PI / 6)
  const p1y = tipY - size * Math.sin(angle - Math.PI / 6)
  const p2x = tipX - size * Math.cos(angle + Math.PI / 6)
  const p2y = tipY - size * Math.sin(angle + Math.PI / 6)
  return `${tipX},${tipY} ${p1x},${p1y} ${p2x},${p2y}`
}

export default TravelMapEditor
