import { useEffect, useRef, useState } from 'react'

import type {
  ChatMessageData,
  CombatResultData,
  DiceRollData,
  HpUpdateData,
  NarrativeData,
} from 'src/lib/useGameSocket'

type LogEntryType =
  | 'narrative'
  | 'chat'
  | 'combat'
  | 'dice'
  | 'hp'
  | 'system'

interface LogEntry {
  type: LogEntryType
  timestamp: number
  content: string
  senderName?: string
  meta?: Record<string, unknown>
}

interface GameLogProps {
  narratives: NarrativeData[]
  chatMessages: ChatMessageData[]
  combatResults: CombatResultData[]
  diceRolls: DiceRollData[]
  hpUpdates: HpUpdateData[]
  chatInput?: string
  onChatInputChange?: (value: string) => void
  onSendChat?: () => void
  showChatInput?: boolean
  filterTypes?: LogEntryType[]
}

const TYPE_COLORS: Record<LogEntryType, string> = {
  narrative: 'text-amber-400',
  chat: 'text-slate-200',
  combat: 'text-red-400',
  dice: 'text-blue-400',
  hp: 'text-green-400',
  system: 'text-slate-500',
}

const TYPE_LABELS: Record<LogEntryType, string> = {
  narrative: 'DM',
  chat: 'Chat',
  combat: 'Combat',
  dice: 'Roll',
  hp: 'HP',
  system: 'System',
}

const GameLog = ({
  narratives,
  chatMessages,
  combatResults,
  diceRolls,
  hpUpdates,
  chatInput = '',
  onChatInputChange,
  onSendChat,
  showChatInput = true,
  filterTypes,
}: GameLogProps) => {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [activeFilter, setActiveFilter] = useState<LogEntryType | 'all'>('all')

  const entries: LogEntry[] = []

  narratives.forEach((n, i) => {
    entries.push({
      type: 'narrative',
      timestamp: Date.now() - (narratives.length - i) * 1000,
      content: n.text,
      senderName: n.senderName,
    })
  })

  chatMessages.forEach((msg, i) => {
    entries.push({
      type: msg.senderType === 'SYSTEM' ? 'system' : 'chat',
      timestamp: Date.now() - (chatMessages.length - i) * 800,
      content: msg.message,
      senderName: msg.senderName,
      meta: { senderType: msg.senderType },
    })
  })

  combatResults.forEach((cr, i) => {
    const content = cr.hit
      ? `${cr.attackerName} hits ${cr.targetName} for ${cr.damage} damage${cr.isCritical ? ' (CRITICAL!)' : ''}`
      : `${cr.attackerName} misses ${cr.targetName}`
    entries.push({
      type: 'combat',
      timestamp: Date.now() - (combatResults.length - i) * 600,
      content,
    })
  })

  diceRolls.forEach((roll, i) => {
    let content = `${roll.rollerName} rolls ${roll.diceType}: ${roll.total}`
    if (roll.isCritical) content += ' (NAT 20!)'
    if (roll.isNat1) content += ' (NAT 1!)'
    entries.push({
      type: 'dice',
      timestamp: Date.now() - (diceRolls.length - i) * 500,
      content,
      meta: { isCritical: roll.isCritical, isNat1: roll.isNat1 },
    })
  })

  hpUpdates.forEach((hp, i) => {
    const delta = hp.newHp - hp.oldHp
    const content =
      delta < 0
        ? `${hp.targetName} takes ${Math.abs(delta)} damage (${hp.newHp}/${hp.hpMax} HP)${hp.cause ? ` from ${hp.cause}` : ''}`
        : `${hp.targetName} heals ${delta} HP (${hp.newHp}/${hp.hpMax} HP)`
    entries.push({
      type: delta < 0 ? 'combat' : 'hp',
      timestamp: Date.now() - (hpUpdates.length - i) * 400,
      content,
    })
  })

  entries.sort((a, b) => a.timestamp - b.timestamp)

  const filteredEntries =
    activeFilter === 'all'
      ? entries
      : entries.filter((e) => e.type === activeFilter)

  const applicableFilters = filterTypes || [
    'all',
    'narrative',
    'chat',
    'combat',
    'dice',
  ]

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [entries.length])

  return (
    <div className="flex h-full flex-col">
      {/* Filter tabs */}
      <div className="flex items-center gap-1 border-b border-slate-700 px-3 py-1">
        <button
          type="button"
          onClick={() => setActiveFilter('all')}
          className={`rounded px-2 py-0.5 text-xs ${
            activeFilter === 'all'
              ? 'bg-slate-700 text-white'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          All
        </button>
        {(applicableFilters as LogEntryType[])
          .filter((t) => t !== ('all' as unknown as LogEntryType))
          .map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setActiveFilter(type)}
              className={`rounded px-2 py-0.5 text-xs ${
                activeFilter === type
                  ? 'bg-slate-700 text-white'
                  : `${TYPE_COLORS[type]} hover:opacity-80`
              }`}
            >
              {TYPE_LABELS[type]}
            </button>
          ))}
      </div>

      {/* Log entries */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-2">
        <div className="space-y-0.5">
          {filteredEntries.map((entry, i) => (
            <p
              key={i}
              className={`text-xs leading-relaxed ${
                entry.meta?.isCritical
                  ? 'font-bold text-yellow-400'
                  : entry.meta?.isNat1
                    ? 'font-bold text-red-400'
                    : entry.meta?.senderType === 'DM'
                      ? 'text-amber-400'
                      : TYPE_COLORS[entry.type]
              }`}
            >
              {entry.senderName && (
                <span className="font-semibold">[{entry.senderName}] </span>
              )}
              {entry.content}
            </p>
          ))}
          {filteredEntries.length === 0 && (
            <p className="text-xs italic text-slate-600">No entries yet...</p>
          )}
        </div>
      </div>

      {/* Chat input */}
      {showChatInput && onSendChat && onChatInputChange && (
        <div className="border-t border-slate-700 p-2">
          <div className="flex gap-1.5">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => onChatInputChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onSendChat()}
              placeholder="Type a message..."
              className="flex-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={onSendChat}
              className="rounded bg-amber-700 px-3 py-1 text-xs font-medium text-white hover:bg-amber-600"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default GameLog
