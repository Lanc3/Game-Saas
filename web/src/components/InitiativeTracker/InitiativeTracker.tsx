interface InitiativeEntry {
  id: string
  name: string
  initiative: number | null
  isActive: boolean
  isPlayer: boolean
  hpCurrent?: number
  hpMax?: number
}

interface InitiativeTrackerProps {
  entries: InitiativeEntry[]
  currentTurnIndex: number
}

const InitiativeTracker = ({
  entries,
  currentTurnIndex,
}: InitiativeTrackerProps) => {
  if (entries.length === 0) return null

  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900/95 p-3 backdrop-blur">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Turn Order
      </h3>
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {entries.map((entry, idx) => {
          const isActive = idx === currentTurnIndex
          return (
            <div
              key={entry.id}
              className={`flex min-w-[60px] flex-col items-center rounded-lg border p-2 ${
                isActive
                  ? 'border-amber-500 bg-amber-900/30'
                  : 'border-slate-700 bg-slate-800'
              }`}
            >
              <span
                className={`text-xs font-semibold ${
                  isActive ? 'text-amber-300' : 'text-slate-300'
                }`}
              >
                {entry.name.slice(0, 8)}
              </span>
              {entry.initiative != null && (
                <span className="text-xs text-slate-500">
                  {entry.initiative}
                </span>
              )}
              {entry.hpMax != null && (
                <div className="mt-1 h-1 w-full rounded-full bg-slate-700">
                  <div
                    className="h-full rounded-full bg-green-500"
                    style={{
                      width: `${Math.max(0, ((entry.hpCurrent ?? 0) / entry.hpMax) * 100)}%`,
                    }}
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default InitiativeTracker
