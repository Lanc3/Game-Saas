interface PlayerHUDProps {
  name: string
  race: string
  className: string
  level: number
  hpCurrent: number
  hpMax: number
  ac: number
  conditions: string[]
  actionUsed: boolean
  bonusActionUsed: boolean
  movementRemaining: number
  movementMax: number
  spellSlots?: { level: number; used: number; max: number }[]
}

const PlayerHUD = ({
  name,
  race,
  className: charClass,
  level,
  hpCurrent,
  hpMax,
  ac,
  conditions,
  actionUsed,
  bonusActionUsed,
  movementRemaining,
  movementMax,
  spellSlots,
}: PlayerHUDProps) => {
  const hpPct = Math.max(0, (hpCurrent / hpMax) * 100)

  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900/95 p-3 shadow-lg backdrop-blur">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-100">{name}</h3>
          <p className="text-xs text-slate-400">
            {race} {charClass} &middot; Level {level}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-center">
            <div className="text-lg font-bold text-blue-400">{ac}</div>
            <div className="text-xs text-slate-500">AC</div>
          </div>
        </div>
      </div>

      {/* HP Bar */}
      <div className="mt-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-300">HP</span>
          <span
            className={
              hpPct > 50
                ? 'text-green-400'
                : hpPct > 25
                  ? 'text-yellow-400'
                  : 'text-red-400'
            }
          >
            {hpCurrent} / {hpMax}
          </span>
        </div>
        <div className="mt-1 h-2 rounded-full bg-slate-700">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              hpPct > 50
                ? 'bg-green-500'
                : hpPct > 25
                  ? 'bg-yellow-500'
                  : 'bg-red-500'
            }`}
            style={{ width: `${hpPct}%` }}
          />
        </div>
      </div>

      {/* Action Economy */}
      <div className="mt-2 flex items-center gap-3">
        <div className="flex items-center gap-1">
          <span
            className={`h-2.5 w-2.5 rounded-full ${actionUsed ? 'bg-slate-600' : 'bg-amber-500'}`}
          />
          <span className="text-xs text-slate-400">Action</span>
        </div>
        <div className="flex items-center gap-1">
          <span
            className={`h-2.5 w-2.5 rounded-full ${bonusActionUsed ? 'bg-slate-600' : 'bg-amber-500'}`}
          />
          <span className="text-xs text-slate-400">Bonus</span>
        </div>
        <div className="ml-auto text-xs text-slate-400">
          Move: {movementRemaining}/{movementMax}ft
        </div>
      </div>

      {/* Conditions */}
      {conditions.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {conditions.map((condition, i) => (
            <span
              key={i}
              className="rounded bg-purple-900/50 px-1.5 py-0.5 text-xs text-purple-300"
            >
              {condition}
            </span>
          ))}
        </div>
      )}

      {/* Spell Slots */}
      {spellSlots && spellSlots.length > 0 && (
        <div className="mt-2">
          <span className="text-xs text-slate-400">Spell Slots</span>
          <div className="mt-0.5 flex gap-2">
            {spellSlots.map((slot) => (
              <div key={slot.level} className="flex items-center gap-0.5">
                <span className="text-xs text-slate-500">L{slot.level}:</span>
                {Array.from({ length: slot.max }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-2 w-2 rounded-full ${
                      i < slot.max - slot.used
                        ? 'bg-blue-500'
                        : 'bg-slate-600'
                    }`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default PlayerHUD
