import { useEffect, useState } from 'react'

interface TurnNotificationProps {
  message: string
  playerName: string
  visible: boolean
  onDismiss?: () => void
}

const TurnNotification = ({
  message,
  playerName,
  visible,
  onDismiss,
}: TurnNotificationProps) => {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (visible) {
      setShow(true)
      const timer = setTimeout(() => {
        setShow(false)
        onDismiss?.()
      }, 4000)
      return () => clearTimeout(timer)
    }
    setShow(false)
  }, [visible, onDismiss])

  if (!show) return null

  return (
    <div className="fixed left-1/2 top-24 z-50 -translate-x-1/2 animate-bounce">
      <div className="rounded-xl border-2 border-amber-500 bg-slate-950/95 px-8 py-4 shadow-2xl shadow-amber-500/20 backdrop-blur">
        <p className="text-center text-xl font-bold text-amber-400">
          {message}
        </p>
        <p className="mt-1 text-center text-sm text-slate-300">{playerName}</p>
      </div>
    </div>
  )
}

export default TurnNotification
