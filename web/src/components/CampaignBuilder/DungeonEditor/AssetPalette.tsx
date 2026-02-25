import { useState } from 'react'

import { useDraggable } from '@dnd-kit/core'
import { clsx } from 'clsx'

import type { AssetDef } from '../types'

import { ASSET_CATEGORIES, getAssetsByCategory } from './assetCatalog'

function DraggableAssetTile({ asset }: { asset: AssetDef }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${asset.key}`,
    data: { asset, source: 'palette' },
  })

  const isSpecial = asset.category === 'Special'

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      title={asset.label}
      className={clsx(
        'group relative flex cursor-grab items-center justify-center rounded-md border transition-all',
        'h-16 w-16',
        isDragging
          ? 'z-50 scale-110 border-amber-400 opacity-70 shadow-lg'
          : 'border-slate-600 bg-slate-800 hover:border-amber-500 hover:bg-slate-700'
      )}
    >
      {isSpecial ? (
        <SpecialIcon assetKey={asset.key} />
      ) : (
        <img
          src={asset.thumbnailPath}
          alt={asset.label}
          className="h-14 w-14 object-contain"
          draggable={false}
        />
      )}
      <span className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-300 opacity-0 shadow transition-opacity group-hover:opacity-100">
        {asset.label}
      </span>
    </div>
  )
}

function SpecialIcon({ assetKey }: { assetKey: string }) {
  const base = 'h-8 w-8'
  if (assetKey === 'playerStart') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={clsx(base, 'text-green-400')}>
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
      </svg>
    )
  }
  if (assetKey === 'lightSource') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={clsx(base, 'text-yellow-400')}>
        <path d="M12 2a7 7 0 00-4 12.73V17a1 1 0 001 1h6a1 1 0 001-1v-2.27A7 7 0 0012 2zm-1 18h2v1a1 1 0 01-1 1 1 1 0 01-1-1v-1z" />
      </svg>
    )
  }
  if (assetKey === 'winZone') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={clsx(base, 'text-purple-400')}>
        <path d="M5 3h14a2 2 0 012 2v2a5 5 0 01-4 4.9V14a5 5 0 01-3 4.58V21h3v2H7v-2h3v-2.42A5 5 0 017 14v-2.1A5 5 0 013 7V5a2 2 0 012-2z" />
      </svg>
    )
  }
  return null
}

const AssetPalette = () => {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    () => new Set(['Floors'])
  )
  const [search, setSearch] = useState('')

  const toggleCategory = (cat: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev)
      if (next.has(cat)) next.delete(cat)
      else next.add(cat)
      return next
    })
  }

  const lowerSearch = search.toLowerCase()

  return (
    <div className="flex h-full w-60 flex-shrink-0 flex-col border-r border-slate-700 bg-slate-900">
      <div className="border-b border-slate-700 px-3 py-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search assets..."
          className="w-full rounded-md border border-slate-600 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-amber-500"
        />
      </div>
      <div className="flex-1 overflow-y-auto">
        {ASSET_CATEGORIES.map((category) => {
          const assets = getAssetsByCategory(category)
          const filtered = search
            ? assets.filter((a) => a.label.toLowerCase().includes(lowerSearch))
            : assets

          if (filtered.length === 0) return null
          const isExpanded = expandedCategories.has(category)

          return (
            <div key={category}>
              <button
                type="button"
                onClick={() => toggleCategory(category)}
                className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              >
                <span>{category}</span>
                <svg
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className={clsx(
                    'h-4 w-4 transition-transform',
                    isExpanded && 'rotate-180'
                  )}
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
              {isExpanded && (
                <div className="flex flex-wrap gap-2 px-3 pb-3">
                  {filtered.map((asset) => (
                    <DraggableAssetTile key={asset.key} asset={asset} />
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default AssetPalette
