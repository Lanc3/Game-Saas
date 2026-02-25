import { useEffect, useState } from 'react'

interface NarrativeOverlayProps {
  text: string
  senderName: string
  onAcknowledge?: () => void
  visible: boolean
}

const NarrativeOverlay = ({
  text,
  senderName,
  onAcknowledge,
  visible,
}: NarrativeOverlayProps) => {
  const [displayedText, setDisplayedText] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!visible || !text) {
      setDisplayedText('')
      setDone(false)
      return
    }

    setDisplayedText('')
    setDone(false)
    let idx = 0
    const interval = setInterval(() => {
      idx++
      if (idx >= text.length) {
        setDisplayedText(text)
        setDone(true)
        clearInterval(interval)
      } else {
        setDisplayedText(text.slice(0, idx))
      }
    }, 30)

    return () => clearInterval(interval)
  }, [text, visible])

  if (!visible) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="mx-4 max-w-2xl rounded-xl border border-amber-800/50 bg-slate-950 p-8 shadow-2xl">
        <div className="mb-4 flex items-center gap-2">
          <div className="h-1 w-8 rounded bg-amber-600" />
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-500">
            {senderName}
          </span>
          <div className="h-1 flex-1 rounded bg-amber-600/30" />
        </div>
        <p className="min-h-[80px] font-serif text-lg leading-relaxed text-slate-200">
          {displayedText}
          {!done && (
            <span className="ml-0.5 inline-block h-5 w-0.5 animate-pulse bg-amber-500" />
          )}
        </p>
        {done && onAcknowledge && (
          <button
            type="button"
            onClick={onAcknowledge}
            className="mt-6 rounded-md bg-amber-700 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-amber-600"
          >
            Continue
          </button>
        )}
      </div>
    </div>
  )
}

export default NarrativeOverlay
