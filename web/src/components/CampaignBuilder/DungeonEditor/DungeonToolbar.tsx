import { useState } from 'react'

import { clsx } from 'clsx'

import { useCampaignStore } from '../campaignStore'

const DungeonToolbar = () => {
  const dungeons = useCampaignStore((s) => s.dungeons)
  const activeDungeonId = useCampaignStore((s) => s.activeDungeonId)
  const addDungeon = useCampaignStore((s) => s.addDungeon)
  const removeDungeon = useCampaignStore((s) => s.removeDungeon)
  const setActiveDungeon = useCampaignStore((s) => s.setActiveDungeon)
  const updateDungeonName = useCampaignStore((s) => s.updateDungeonName)
  const updateDungeonSize = useCampaignStore((s) => s.updateDungeonSize)
  const clearDungeon = useCampaignStore((s) => s.clearDungeon)
  const undo = useCampaignStore((s) => s.undo)
  const redo = useCampaignStore((s) => s.redo)
  const undoStack = useCampaignStore((s) => s.undoStack)
  const redoStack = useCampaignStore((s) => s.redoStack)

  const [showNewInput, setShowNewInput] = useState(false)
  const [newName, setNewName] = useState('')

  const activeDungeon = dungeons.find((d) => d.id === activeDungeonId)

  const handleCreate = () => {
    if (newName.trim()) {
      addDungeon(newName.trim())
      setNewName('')
      setShowNewInput(false)
    }
  }

  return (
    <div className="flex items-center gap-2 border-b border-slate-700 bg-slate-900 px-3 py-2">
      {/* Dungeon selector */}
      <div className="flex items-center gap-1">
        {dungeons.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setActiveDungeon(d.id)}
            className={clsx(
              'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
              d.id === activeDungeonId
                ? 'bg-amber-600/30 text-amber-300'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            )}
          >
            {d.name}
          </button>
        ))}
        {showNewInput ? (
          <div className="flex items-center gap-1">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              placeholder="Dungeon name..."
              className="w-28 rounded border border-slate-600 bg-slate-800 px-2 py-0.5 text-xs text-slate-200 outline-none focus:border-amber-500"
              autoFocus
            />
            <button
              type="button"
              onClick={handleCreate}
              className="rounded bg-amber-600 px-2 py-0.5 text-xs text-white hover:bg-amber-500"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setShowNewInput(false)}
              className="text-xs text-slate-500 hover:text-slate-300"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowNewInput(true)}
            className="flex items-center gap-0.5 rounded-md border border-dashed border-slate-600 px-2 py-1 text-xs text-slate-500 hover:border-slate-500 hover:text-slate-300"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
              <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
            </svg>
            New
          </button>
        )}
      </div>

      <div className="mx-2 h-5 w-px bg-slate-700" />

      {/* Active dungeon controls */}
      {activeDungeon && (
        <>
          <input
            type="text"
            value={activeDungeon.name}
            onChange={(e) =>
              updateDungeonName(activeDungeon.id, e.target.value)
            }
            className="w-32 rounded border border-slate-600 bg-slate-800 px-2 py-0.5 text-xs text-slate-200 outline-none focus:border-amber-500"
          />

          <div className="flex items-center gap-1 text-xs text-slate-400">
            <label className="flex items-center gap-1">
              W
              <input
                type="number"
                min={3}
                max={30}
                value={activeDungeon.width}
                onChange={(e) =>
                  updateDungeonSize(
                    activeDungeon.id,
                    Number(e.target.value),
                    activeDungeon.height
                  )
                }
                className="w-12 rounded border border-slate-600 bg-slate-800 px-1.5 py-0.5 text-xs text-slate-200 outline-none focus:border-amber-500"
              />
            </label>
            <span>&times;</span>
            <label className="flex items-center gap-1">
              H
              <input
                type="number"
                min={3}
                max={30}
                value={activeDungeon.height}
                onChange={(e) =>
                  updateDungeonSize(
                    activeDungeon.id,
                    activeDungeon.width,
                    Number(e.target.value)
                  )
                }
                className="w-12 rounded border border-slate-600 bg-slate-800 px-1.5 py-0.5 text-xs text-slate-200 outline-none focus:border-amber-500"
              />
            </label>
          </div>

          <div className="mx-2 h-5 w-px bg-slate-700" />

          {/* Undo / Redo */}
          <button
            type="button"
            onClick={undo}
            disabled={undoStack.length === 0}
            title="Undo (Ctrl+Z)"
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200 disabled:opacity-30"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
              <path fillRule="evenodd" d="M7.793 2.232a.75.75 0 01-.025 1.06L3.622 7.25h10.003a5.375 5.375 0 010 10.75H10.75a.75.75 0 010-1.5h2.875a3.875 3.875 0 000-7.75H3.622l4.146 3.957a.75.75 0 01-1.036 1.085l-5.5-5.25a.75.75 0 010-1.085l5.5-5.25a.75.75 0 011.06.025z" clipRule="evenodd" />
            </svg>
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={redoStack.length === 0}
            title="Redo (Ctrl+Y)"
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200 disabled:opacity-30"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 -scale-x-100">
              <path fillRule="evenodd" d="M7.793 2.232a.75.75 0 01-.025 1.06L3.622 7.25h10.003a5.375 5.375 0 010 10.75H10.75a.75.75 0 010-1.5h2.875a3.875 3.875 0 000-7.75H3.622l4.146 3.957a.75.75 0 01-1.036 1.085l-5.5-5.25a.75.75 0 010-1.085l5.5-5.25a.75.75 0 011.06.025z" clipRule="evenodd" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => clearDungeon(activeDungeon.id)}
            title="Clear dungeon"
            className="rounded p-1 text-slate-400 hover:bg-red-900/50 hover:text-red-400"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
              <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.519.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5z" clipRule="evenodd" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Delete dungeon "${activeDungeon.name}"?`)) {
                removeDungeon(activeDungeon.id)
              }
            }}
            title="Delete dungeon"
            className="rounded p-1 text-slate-400 hover:bg-red-900/50 hover:text-red-400"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
        </>
      )}
    </div>
  )
}

export default DungeonToolbar
