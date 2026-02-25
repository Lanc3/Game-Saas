import { useCallback, useEffect, useRef, useState } from 'react'

export interface AttackRollData {
  d20: number
  modifier: number
  total: number
  targetAC: number
  isHit: boolean
  isCritical: boolean
}

export interface DamageRollData {
  dice: string
  rolls: number[]
  modifier: number
  total: number
}

interface CombatRollOverlayProps {
  visible: boolean
  attackerName: string
  targetName: string
  attackRoll: AttackRollData
  damageRoll?: DamageRollData | null
  onComplete: () => void
}

type Phase = 'attack-spin' | 'attack-result' | 'damage-spin' | 'damage-result' | 'done'

const SPIN_DURATION = 600
const SPIN_INTERVAL = 50
const RESULT_HOLD = 1500
const FINAL_HOLD = 1000

const CombatRollOverlay = ({
  visible,
  attackerName,
  targetName,
  attackRoll,
  damageRoll,
  onComplete,
}: CombatRollOverlayProps) => {
  const [phase, setPhase] = useState<Phase>('attack-spin')
  const [spinValue, setSpinValue] = useState(1)
  const [damageSpinValue, setDamageSpinValue] = useState(1)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const spinRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const cleanup = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    if (spinRef.current) clearInterval(spinRef.current)
    timerRef.current = null
    spinRef.current = null
  }, [])

  useEffect(() => {
    if (!visible) {
      cleanup()
      setPhase('attack-spin')
      return
    }

    setPhase('attack-spin')
    setSpinValue(1)
    setDamageSpinValue(1)

    spinRef.current = setInterval(() => {
      setSpinValue(Math.floor(Math.random() * 20) + 1)
    }, SPIN_INTERVAL)

    timerRef.current = setTimeout(() => {
      if (spinRef.current) clearInterval(spinRef.current)
      spinRef.current = null
      setSpinValue(attackRoll.d20)
      setPhase('attack-result')

      timerRef.current = setTimeout(() => {
        if (attackRoll.isHit && damageRoll) {
          setPhase('damage-spin')

          const maxDie = damageRoll.dice
            ? parseInt(damageRoll.dice.split('d')[1]) || 8
            : 8
          spinRef.current = setInterval(() => {
            setDamageSpinValue(Math.floor(Math.random() * maxDie) + 1)
          }, SPIN_INTERVAL)

          timerRef.current = setTimeout(() => {
            if (spinRef.current) clearInterval(spinRef.current)
            spinRef.current = null
            setDamageSpinValue(damageRoll.total)
            setPhase('damage-result')

            timerRef.current = setTimeout(() => {
              setPhase('done')
              onComplete()
            }, FINAL_HOLD)
          }, SPIN_DURATION)
        } else {
          timerRef.current = setTimeout(() => {
            setPhase('done')
            onComplete()
          }, FINAL_HOLD)
        }
      }, RESULT_HOLD)
    }, SPIN_DURATION)

    return cleanup
  }, [visible, attackRoll, damageRoll, onComplete, cleanup])

  if (!visible || phase === 'done') return null

  const showAttackResult =
    phase === 'attack-result' ||
    phase === 'damage-spin' ||
    phase === 'damage-result'
  const showDamage = phase === 'damage-spin' || phase === 'damage-result'
  const showDamageResult = phase === 'damage-result'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div
        className={`w-full max-w-md rounded-xl border-2 bg-slate-900/95 p-6 shadow-2xl transition-all duration-300 ${
          attackRoll.isCritical && showAttackResult
            ? 'animate-pulse border-yellow-400 shadow-yellow-500/30'
            : showAttackResult && attackRoll.isHit
              ? 'border-green-500 shadow-green-500/20'
              : showAttackResult && !attackRoll.isHit
                ? 'border-red-500 shadow-red-500/20'
                : 'border-slate-600'
        }`}
      >
        {/* Header */}
        <div className="mb-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Combat
          </p>
          <p className="mt-1 text-lg font-bold text-slate-100">
            <span className="text-amber-400">{attackerName}</span>
            <span className="mx-2 text-slate-500">vs</span>
            <span className="text-red-400">{targetName}</span>
          </p>
        </div>

        {/* Attack Roll Section */}
        <div className="mb-4 rounded-lg border border-slate-700 bg-slate-800/80 p-4">
          <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
            Attack Roll
          </p>

          <div className="flex items-center justify-center gap-3">
            {/* d20 display */}
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-xl border-2 transition-all duration-200 ${
                phase === 'attack-spin'
                  ? 'animate-bounce border-slate-500 bg-slate-700'
                  : attackRoll.isCritical
                    ? 'border-yellow-400 bg-yellow-900/50'
                    : attackRoll.d20 === 1
                      ? 'border-red-500 bg-red-900/50'
                      : 'border-slate-500 bg-slate-700'
              }`}
            >
              <span
                className={`font-mono text-3xl font-bold ${
                  phase === 'attack-spin'
                    ? 'text-slate-300'
                    : attackRoll.isCritical
                      ? 'text-yellow-400'
                      : attackRoll.d20 === 1
                        ? 'text-red-400'
                        : 'text-white'
                }`}
              >
                {phase === 'attack-spin' ? spinValue : attackRoll.d20}
              </span>
            </div>

            {showAttackResult && (
              <>
                <span className="text-lg text-slate-400">+</span>
                <span className="font-mono text-xl font-bold text-slate-200">
                  {attackRoll.modifier}
                </span>
                <span className="text-lg text-slate-400">=</span>
                <span className="font-mono text-2xl font-bold text-white">
                  {attackRoll.total}
                </span>
                <span className="text-sm text-slate-400">
                  vs AC{' '}
                  <span className="font-bold text-slate-200">
                    {attackRoll.targetAC}
                  </span>
                </span>
              </>
            )}
          </div>

          {/* Hit/Miss Banner */}
          {showAttackResult && (
            <div className="mt-3 text-center">
              {attackRoll.isCritical ? (
                <p className="text-2xl font-black tracking-wider text-yellow-400 drop-shadow-lg">
                  CRITICAL HIT!
                </p>
              ) : attackRoll.isHit ? (
                <p className="text-2xl font-black tracking-wider text-green-400">
                  HIT!
                </p>
              ) : (
                <p className="text-2xl font-black tracking-wider text-slate-500">
                  MISS
                </p>
              )}
            </div>
          )}
        </div>

        {/* Damage Roll Section */}
        {showDamage && damageRoll && (
          <div
            className={`rounded-lg border p-4 transition-all duration-300 ${
              attackRoll.isCritical
                ? 'border-yellow-500/50 bg-yellow-900/20'
                : 'border-slate-700 bg-slate-800/80'
            }`}
          >
            <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
              Damage Roll
              {damageRoll.dice && (
                <span className="ml-1 text-slate-500">({damageRoll.dice})</span>
              )}
            </p>

            <div className="flex items-center justify-center gap-3">
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-lg border-2 transition-all duration-200 ${
                  phase === 'damage-spin'
                    ? 'animate-bounce border-red-500/50 bg-slate-700'
                    : 'border-red-500 bg-red-900/40'
                }`}
              >
                <span
                  className={`font-mono text-2xl font-bold ${
                    phase === 'damage-spin' ? 'text-slate-300' : 'text-red-400'
                  }`}
                >
                  {phase === 'damage-spin' ? damageSpinValue : damageRoll.total}
                </span>
              </div>

              {showDamageResult && (
                <>
                  {damageRoll.rolls.length > 0 && (
                    <span className="text-sm text-slate-400">
                      [{damageRoll.rolls.join(', ')}]
                    </span>
                  )}
                  {damageRoll.modifier !== 0 && (
                    <>
                      <span className="text-slate-400">+</span>
                      <span className="font-mono text-lg font-bold text-slate-200">
                        {damageRoll.modifier}
                      </span>
                    </>
                  )}
                  <span className="text-slate-400">=</span>
                  <span className="font-mono text-2xl font-bold text-red-400">
                    {damageRoll.total}
                  </span>
                  <span className="text-sm font-semibold text-slate-400">
                    damage
                  </span>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CombatRollOverlay
