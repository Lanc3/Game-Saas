import { useCampaignStore } from '../campaignStore'
import type { Orientation, WinCondition, WinConditionType } from '../types'

const ORIENTATIONS: Orientation[] = ['N', 'E', 'S', 'W']
const WIN_TYPES: { value: WinConditionType; label: string }[] = [
  { value: 'killAll', label: 'Kill All Enemies' },
  { value: 'findLoot', label: 'Find Loot' },
  { value: 'reachExit', label: 'Reach Exit' },
  { value: 'survive', label: 'Survive Rounds' },
  { value: 'custom', label: 'Custom' },
]

const PropertiesPanel = () => {
  const dungeons = useCampaignStore((s) => s.dungeons)
  const activeDungeonId = useCampaignStore((s) => s.activeDungeonId)
  const selectedEntityId = useCampaignStore((s) => s.selectedEntityId)
  const updateEntity = useCampaignStore((s) => s.updateEntity)
  const removeEntity = useCampaignStore((s) => s.removeEntity)
  const setSelectedEntity = useCampaignStore((s) => s.setSelectedEntity)
  const setWinCondition = useCampaignStore((s) => s.setWinCondition)
  const setPlayerStart = useCampaignStore((s) => s.setPlayerStart)

  const dungeon = dungeons.find((d) => d.id === activeDungeonId)
  if (!dungeon) return null

  const entity = dungeon.entities.find((e) => e.id === selectedEntityId)

  return (
    <div className="flex h-full w-64 flex-shrink-0 flex-col border-l border-slate-700 bg-slate-900">
      <div className="border-b border-slate-700 px-3 py-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Properties
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {/* Entity properties */}
        {entity ? (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Type
              </label>
              <span className="rounded bg-slate-800 px-2 py-0.5 text-xs capitalize text-amber-300">
                {entity.type}
              </span>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Position
              </label>
              <span className="text-xs text-slate-300">
                ({entity.x}, {entity.y})
              </span>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Orientation
              </label>
              <div className="flex gap-1">
                {ORIENTATIONS.map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() =>
                      updateEntity(dungeon.id, entity.id, { orientation: o })
                    }
                    className={`rounded px-2 py-0.5 text-xs ${
                      entity.orientation === o
                        ? 'bg-amber-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>

            {/* Enemy-specific */}
            {entity.type === 'enemy' && (
              <>
                <div>
                  <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-500">
                    Enemy Name
                  </label>
                  <input
                    type="text"
                    value={(entity.properties.name as string) ?? ''}
                    onChange={(e) =>
                      updateEntity(dungeon.id, entity.id, {
                        properties: { ...entity.properties, name: e.target.value },
                      })
                    }
                    className="w-full rounded border border-slate-600 bg-slate-800 px-2 py-1 text-xs text-slate-200 outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-500">
                    Challenge Rating
                  </label>
                  <input
                    type="text"
                    value={(entity.properties.cr as string) ?? '1/4'}
                    onChange={(e) =>
                      updateEntity(dungeon.id, entity.id, {
                        properties: { ...entity.properties, cr: e.target.value },
                      })
                    }
                    className="w-full rounded border border-slate-600 bg-slate-800 px-2 py-1 text-xs text-slate-200 outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-500">
                    AI Behavior
                  </label>
                  <select
                    value={(entity.properties.behavior as string) ?? 'patrol'}
                    onChange={(e) =>
                      updateEntity(dungeon.id, entity.id, {
                        properties: { ...entity.properties, behavior: e.target.value },
                      })
                    }
                    className="w-full rounded border border-slate-600 bg-slate-800 px-2 py-1 text-xs text-slate-200 outline-none focus:border-amber-500"
                  >
                    <option value="patrol">Patrol</option>
                    <option value="guard">Guard</option>
                    <option value="aggressive">Aggressive</option>
                    <option value="passive">Passive</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-500">
                    Aggro Range
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={(entity.properties.aggroRange as number) ?? 3}
                    onChange={(e) =>
                      updateEntity(dungeon.id, entity.id, {
                        properties: {
                          ...entity.properties,
                          aggroRange: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full rounded border border-slate-600 bg-slate-800 px-2 py-1 text-xs text-slate-200 outline-none focus:border-amber-500"
                  />
                </div>
              </>
            )}

            {/* Light-specific */}
            {entity.type === 'light' && (
              <>
                <div>
                  <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-500">
                    Radius
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={(entity.properties.radius as number) ?? 3}
                    onChange={(e) =>
                      updateEntity(dungeon.id, entity.id, {
                        properties: {
                          ...entity.properties,
                          radius: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full accent-amber-500"
                  />
                  <span className="text-[10px] text-slate-500">
                    {(entity.properties.radius as number) ?? 3} tiles
                  </span>
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-500">
                    Color
                  </label>
                  <input
                    type="color"
                    value={(entity.properties.color as string) ?? '#fbbf24'}
                    onChange={(e) =>
                      updateEntity(dungeon.id, entity.id, {
                        properties: { ...entity.properties, color: e.target.value },
                      })
                    }
                    className="h-8 w-full cursor-pointer rounded border border-slate-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-500">
                    Intensity
                  </label>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.1}
                    value={(entity.properties.intensity as number) ?? 0.8}
                    onChange={(e) =>
                      updateEntity(dungeon.id, entity.id, {
                        properties: {
                          ...entity.properties,
                          intensity: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full accent-amber-500"
                  />
                </div>
              </>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  removeEntity(dungeon.id, entity.id)
                  setSelectedEntity(null)
                }}
                className="w-full rounded bg-red-900/30 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-900/50"
              >
                Delete Entity
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Win Condition */}
            <div>
              <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Win Condition
              </h4>
              <select
                value={dungeon.winCondition.type}
                onChange={(e) =>
                  setWinCondition(dungeon.id, {
                    type: e.target.value as WinConditionType,
                  })
                }
                className="w-full rounded border border-slate-600 bg-slate-800 px-2 py-1 text-xs text-slate-200 outline-none focus:border-amber-500"
              >
                {WIN_TYPES.map((wt) => (
                  <option key={wt.value} value={wt.value}>
                    {wt.label}
                  </option>
                ))}
              </select>

              {dungeon.winCondition.type === 'findLoot' && (
                <input
                  type="text"
                  placeholder="Loot ID..."
                  value={dungeon.winCondition.lootId ?? ''}
                  onChange={(e) =>
                    setWinCondition(dungeon.id, {
                      ...dungeon.winCondition,
                      lootId: e.target.value,
                    })
                  }
                  className="mt-2 w-full rounded border border-slate-600 bg-slate-800 px-2 py-1 text-xs text-slate-200 outline-none focus:border-amber-500"
                />
              )}
              {dungeon.winCondition.type === 'survive' && (
                <input
                  type="number"
                  placeholder="Rounds..."
                  min={1}
                  value={dungeon.winCondition.rounds ?? 5}
                  onChange={(e) =>
                    setWinCondition(dungeon.id, {
                      ...dungeon.winCondition,
                      rounds: Number(e.target.value),
                    })
                  }
                  className="mt-2 w-full rounded border border-slate-600 bg-slate-800 px-2 py-1 text-xs text-slate-200 outline-none focus:border-amber-500"
                />
              )}
              {dungeon.winCondition.type === 'custom' && (
                <textarea
                  placeholder="Describe the win condition..."
                  value={dungeon.winCondition.description ?? ''}
                  onChange={(e) =>
                    setWinCondition(dungeon.id, {
                      ...dungeon.winCondition,
                      description: e.target.value,
                    })
                  }
                  className="mt-2 w-full rounded border border-slate-600 bg-slate-800 px-2 py-1 text-xs text-slate-200 outline-none focus:border-amber-500"
                  rows={3}
                />
              )}
            </div>

            {/* Player Start */}
            <div>
              <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Player Start
              </h4>
              {dungeon.playerStart ? (
                <div className="space-y-2">
                  <span className="text-xs text-slate-300">
                    Position: ({dungeon.playerStart.x}, {dungeon.playerStart.y})
                  </span>
                  <div>
                    <label className="mb-1 block text-[10px] text-slate-500">
                      Spawn Slots
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={dungeon.playerStart.slots}
                      onChange={(e) =>
                        setPlayerStart(dungeon.id, {
                          ...dungeon.playerStart!,
                          slots: Number(e.target.value),
                        })
                      }
                      className="w-full rounded border border-slate-600 bg-slate-800 px-2 py-1 text-xs text-slate-200 outline-none focus:border-amber-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setPlayerStart(dungeon.id, null)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Remove Start Point
                  </button>
                </div>
              ) : (
                <p className="text-[10px] text-slate-600">
                  Drag &quot;Player Start&quot; from palette onto grid
                </p>
              )}
            </div>

            {/* Entity summary */}
            <div>
              <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Summary
              </h4>
              <ul className="space-y-0.5 text-xs text-slate-400">
                <li>Tiles: {dungeon.tiles.length}</li>
                <li>
                  Enemies:{' '}
                  {dungeon.entities.filter((e) => e.type === 'enemy').length}
                </li>
                <li>
                  Lights:{' '}
                  {dungeon.entities.filter((e) => e.type === 'light').length}
                </li>
                <li>
                  Props:{' '}
                  {dungeon.entities.filter((e) => e.type === 'prop').length}
                </li>
              </ul>
            </div>

            {/* Click hint */}
            <p className="text-[10px] text-slate-600">
              Click an entity on the grid to edit its properties
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default PropertiesPanel
