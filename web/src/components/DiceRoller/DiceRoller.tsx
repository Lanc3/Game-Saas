import { useEffect, useState } from 'react'

import type { DiceRollData } from 'src/lib/useGameSocket'

interface DiceRollerProps {
  latestRoll?: DiceRollData | null
  rollHistory: DiceRollData[]
  onRoll?: (diceType: string) => void
  showControls?: boolean
}

const DICE_TYPES = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20']

const DiceRoller = ({
  latestRoll,
  rollHistory,
  onRoll,
  showControls = false,
}: DiceRollerProps) => {
  const [animating, setAnimating] = useState(false)
  const [displayValue, setDisplayValue] = useState<number | null>(null)
  const [animDiceType, setAnimDiceType] = useState('')

  useEffect(() => {
    if (!latestRoll) return
    setAnimating(true)
    setAnimDiceType(latestRoll.diceType)

    const sides = parseInt(latestRoll.diceType.replace('d', ''))
    let frame = 0
    const totalFrames = 12
    const interval = setInterval(() => {
      frame++
      setDisplayValue(Math.floor(Math.random() * sides) + 1)
      if (frame >= totalFrames) {
        clearInterval(interval)
        setDisplayValue(latestRoll.total)
        setAnimating(false)
      }
    }, 50)

    return () => clearInterval(interval)
  }, [latestRoll])

  const diceShapeClass = animDiceType === 'd20' ? 'rounded-xl' : 'rounded-lg'

  return (
    <div className="space-y-3">
      {/* Dice display */}
      {displayValue != null && (
        <div className="flex flex-col items-center">
          <div
            className={`flex h-20 w-20 items-center justify-center border-2 ${diceShapeClass} transition-all duration-200 ${
              animating
                ? 'animate-spin border-slate-500 bg-slate-800'
                : latestRoll?.isCritical
                  ? 'border-yellow-400 bg-yellow-900/40 shadow-lg shadow-yellow-500/30'
                  : latestRoll?.isNat1
                    ? 'border-red-500 bg-red-900/40 shadow-lg shadow-red-500/30'
                    : 'border-slate-600 bg-slate-800'
            }`}
          >
            <span
              className={`font-mono text-3xl font-bold ${
                latestRoll?.isCritical
                  ? 'text-yellow-400'
                  : latestRoll?.isNat1
                    ? 'text-red-400'
                    : 'text-white'
              }`}
            >
              {displayValue}
            </span>
          </div>
          {!animating && latestRoll && (
            <div className="mt-2 text-center">
              <p className="text-xs text-slate-400">
                {latestRoll.rollerName} rolled {latestRoll.diceType}
              </p>
              {latestRoll.isCritical && (
                <p className="mt-0.5 text-sm font-bold text-yellow-400">
                  NATURAL 20!
                </p>
              )}
              {latestRoll.isNat1 && (
                <p className="mt-0.5 text-sm font-bold text-red-400">
                  NATURAL 1!
                </p>
              )}
              {latestRoll.label && (
                <p className="mt-0.5 text-xs text-slate-500">
                  {latestRoll.label}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Roll buttons */}
      {showControls && onRoll && (
        <div className="grid grid-cols-3 gap-1.5">
          {DICE_TYPES.map((dice) => (
            <button
              key={dice}
              type="button"
              onClick={() => onRoll(dice)}
              className="rounded-md bg-slate-800 px-2 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
            >
              {dice}
            </button>
          ))}
        </div>
      )}

      {/* Roll history */}
      {rollHistory.length > 0 && (
        <div className="max-h-32 overflow-y-auto">
          <h4 className="mb-1 text-xs font-semibold text-slate-400">
            History
          </h4>
          <ul className="space-y-0.5">
            {rollHistory
              .slice()
              .reverse()
              .slice(0, 10)
              .map((roll, i) => (
                <li
                  key={i}
                  className={`flex items-center justify-between rounded px-2 py-0.5 text-xs ${
                    roll.isCritical
                      ? 'bg-yellow-900/20 text-yellow-400'
                      : roll.isNat1
                        ? 'bg-red-900/20 text-red-400'
                        : 'text-slate-400'
                  }`}
                >
                  <span>
                    {roll.rollerName}: {roll.diceType}
                  </span>
                  <span className="font-mono font-bold">{roll.total}</span>
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default DiceRoller
