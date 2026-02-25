interface ActionPanelProps {
  isMyTurn: boolean
  activePlayerName?: string
  actionUsed: boolean
  bonusActionUsed: boolean
  movementRemaining: number
  onMove: () => void
  onAttack: () => void
  onCastSpell: () => void
  onDash: () => void
  onDodge: () => void
  onUseItem: () => void
  onTalk: () => void
  onEndTurn: () => void
  selectedAction?: string | null
}

const ActionPanel = ({
  isMyTurn,
  activePlayerName,
  actionUsed,
  bonusActionUsed,
  movementRemaining,
  onMove,
  onAttack,
  onCastSpell,
  onDash,
  onDodge,
  onUseItem,
  onTalk,
  onEndTurn,
  selectedAction,
}: ActionPanelProps) => {
  if (!isMyTurn) {
    return (
      <div className="rounded-lg border border-slate-700 bg-slate-900/95 p-4 text-center backdrop-blur">
        <p className="text-sm text-slate-400">
          Waiting for{' '}
          <span className="font-semibold text-amber-400">
            {activePlayerName || 'another player'}
          </span>
          ...
        </p>
      </div>
    )
  }

  const canAct = !actionUsed
  const canMove = movementRemaining > 0

  const actions = [
    {
      id: 'MOVE',
      label: 'Move',
      icon: '🏃',
      disabled: !canMove,
      onClick: onMove,
      color: 'bg-blue-700 hover:bg-blue-600',
    },
    {
      id: 'ATTACK',
      label: 'Attack',
      icon: '⚔️',
      disabled: !canAct,
      onClick: onAttack,
      color: 'bg-red-700 hover:bg-red-600',
    },
    {
      id: 'CAST_SPELL',
      label: 'Cast Spell',
      icon: '✨',
      disabled: !canAct,
      onClick: onCastSpell,
      color: 'bg-purple-700 hover:bg-purple-600',
    },
    {
      id: 'DASH',
      label: 'Dash',
      icon: '💨',
      disabled: !canAct,
      onClick: onDash,
      color: 'bg-cyan-700 hover:bg-cyan-600',
    },
    {
      id: 'DODGE',
      label: 'Dodge',
      icon: '🛡️',
      disabled: !canAct,
      onClick: onDodge,
      color: 'bg-slate-700 hover:bg-slate-600',
    },
    {
      id: 'USE_ITEM',
      label: 'Use Item',
      icon: '🎒',
      disabled: !canAct,
      onClick: onUseItem,
      color: 'bg-amber-700 hover:bg-amber-600',
    },
    {
      id: 'TALK',
      label: 'Talk',
      icon: '💬',
      disabled: false,
      onClick: onTalk,
      color: 'bg-green-700 hover:bg-green-600',
    },
  ]

  return (
    <div className="rounded-lg border border-amber-500/30 bg-slate-900/95 p-3 backdrop-blur">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-bold text-amber-400">Your Turn!</h3>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={action.onClick}
            disabled={action.disabled}
            className={`flex flex-col items-center rounded-md px-2 py-2 text-xs font-medium text-white transition-all disabled:opacity-30 ${
              selectedAction === action.id
                ? 'ring-2 ring-amber-400 ring-offset-1 ring-offset-slate-900'
                : ''
            } ${action.color}`}
          >
            <span className="text-base">{action.icon}</span>
            <span className="mt-0.5">{action.label}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={onEndTurn}
          className="flex flex-col items-center rounded-md bg-slate-800 px-2 py-2 text-xs font-medium text-slate-300 transition-all hover:bg-slate-700"
        >
          <span className="text-base">⏭️</span>
          <span className="mt-0.5">End Turn</span>
        </button>
      </div>
    </div>
  )
}

export default ActionPanel
