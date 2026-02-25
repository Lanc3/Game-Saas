import { useEffect, useState } from 'react'

interface LevelUpPopupProps {
  visible: boolean
  characterName: string
  newLevel: number
  newHpMax: number
  onDismiss: () => void
}

const LevelUpPopup = ({
  visible,
  characterName,
  newLevel,
  newHpMax,
  onDismiss,
}: LevelUpPopupProps) => {
  const [animPhase, setAnimPhase] = useState<'enter' | 'hold' | 'exit'>('enter')

  useEffect(() => {
    if (!visible) {
      setAnimPhase('enter')
      return
    }
    setAnimPhase('enter')
    const enterTimer = setTimeout(() => setAnimPhase('hold'), 300)
    return () => clearTimeout(enterTimer)
  }, [visible])

  if (!visible) return null

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div
        className={`relative w-full max-w-sm overflow-hidden rounded-2xl border-2 border-yellow-400 bg-gradient-to-b from-yellow-900/90 via-slate-900/95 to-slate-900/95 p-8 shadow-2xl shadow-yellow-500/20 transition-all duration-500 ${
          animPhase === 'enter'
            ? 'scale-90 opacity-0'
            : 'scale-100 opacity-100'
        }`}
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="absolute animate-bounce text-lg"
              style={{
                left: `${(i * 17 + 5) % 90}%`,
                top: `${(i * 23 + 10) % 80}%`,
                animationDelay: `${i * 0.15}s`,
                animationDuration: `${1.5 + (i % 3) * 0.5}s`,
                opacity: 0.6,
              }}
            >
              {['*', '+', '*', '+'][i % 4]}
            </div>
          ))}
        </div>

        <div className="relative text-center">
          <div className="mb-2 text-5xl">
            <span className="inline-block animate-bounce">&#9733;</span>
          </div>

          <h2 className="mb-1 text-xs font-bold uppercase tracking-[0.25em] text-yellow-400/80">
            Level Up!
          </h2>

          <p className="mb-4 text-3xl font-black text-white">
            Level {newLevel}
          </p>

          <p className="mb-6 text-sm text-yellow-200/70">
            <span className="font-semibold text-yellow-300">{characterName}</span>{' '}
            has grown stronger!
          </p>

          <div className="mx-auto mb-6 flex max-w-xs justify-center gap-4">
            <div className="rounded-lg border border-yellow-600/40 bg-yellow-900/30 px-4 py-2">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-yellow-400/60">
                Max HP
              </p>
              <p className="text-xl font-bold text-green-400">{newHpMax}</p>
            </div>
            <div className="rounded-lg border border-yellow-600/40 bg-yellow-900/30 px-4 py-2">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-yellow-400/60">
                Level
              </p>
              <p className="text-xl font-bold text-yellow-300">{newLevel}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            className="rounded-lg bg-yellow-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-yellow-600/30 transition-all hover:bg-yellow-500 hover:shadow-yellow-500/40"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  )
}

export default LevelUpPopup
