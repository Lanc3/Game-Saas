interface AdminDmControlPanelProps {
  gameState: string
  sessionId?: string
  onAdvancePhase: (action: string, data?: Record<string, unknown>) => void
  onStartGame: () => void
  readyCount: number
  minPlayers: number
  allPositioned: boolean
  activePlayerName?: string
}

const AdminDmControlPanel = ({
  gameState,
  onAdvancePhase,
  onStartGame,
  readyCount,
  minPlayers,
  allPositioned,
  activePlayerName,
}: AdminDmControlPanelProps) => {
  return (
    <div aria-label="Dungeon master control panel" className="space-y-2">
      <h3 className="text-sm font-semibold text-slate-200">
        Phase Controls
      </h3>
      <div className="flex flex-col gap-1.5">
        {gameState === 'LOBBY' && (
          <button
            type="button"
            onClick={onStartGame}
            disabled={readyCount < minPlayers}
            className="rounded-md bg-green-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-green-600 disabled:opacity-40"
          >
            Start Game ({readyCount} ready)
          </button>
        )}
        {gameState === 'POSITION_SELECT' && (
          <button
            type="button"
            onClick={() => onAdvancePhase('POSITIONS_LOCKED')}
            disabled={!allPositioned}
            className="rounded-md bg-blue-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-600 disabled:opacity-40"
          >
            Lock Positions
          </button>
        )}
        {gameState === 'NARRATIVE' && (
          <button
            type="button"
            onClick={() => onAdvancePhase('NARRATIVE_DONE')}
            className="rounded-md bg-purple-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-purple-600"
          >
            Begin Combat
          </button>
        )}
        {gameState === 'ROLL_INITIATIVE' && (
          <button
            type="button"
            onClick={() => onAdvancePhase('INITIATIVE_SET')}
            className="rounded-md bg-amber-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-amber-600"
          >
            Roll Initiative
          </button>
        )}
        {gameState === 'PLAYER_TURN' && (
          <>
            {activePlayerName && (
              <div className="rounded bg-slate-800 px-2 py-1.5 text-xs text-amber-300">
                Active: {activePlayerName}
              </div>
            )}
            <button
              type="button"
              onClick={() => onAdvancePhase('NEXT_PLAYER_TURN')}
              className="rounded-md bg-slate-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-600"
            >
              Next Player Turn
            </button>
            <button
              type="button"
              onClick={() => onAdvancePhase('ALL_PLAYERS_DONE')}
              className="rounded-md bg-red-800 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-red-700"
            >
              End Player Phase
            </button>
          </>
        )}
        {gameState === 'ENEMY_TURN' && (
          <button
            type="button"
            onClick={() => onAdvancePhase('ENEMY_DONE')}
            className="rounded-md bg-red-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-red-600"
          >
            End Enemy Turn
          </button>
        )}
        {gameState === 'RESOLVE' && (
          <button
            type="button"
            onClick={() => onAdvancePhase('RESOLVE_DONE')}
            className="rounded-md bg-slate-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-600"
          >
            Resolve Round
          </button>
        )}
        {gameState === 'END_ROUND' && (
          <>
            <button
              type="button"
              onClick={() => onAdvancePhase('ROUND_END')}
              className="rounded-md bg-blue-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-600"
            >
              Next Round
            </button>
            <button
              type="button"
              onClick={() => onAdvancePhase('DUNGEON_COMPLETE')}
              className="rounded-md bg-green-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-green-600"
            >
              Dungeon Complete
            </button>
          </>
        )}
        {gameState === 'TAVERN' && (
          <button
            type="button"
            onClick={() => onAdvancePhase('OPEN_MAP')}
            className="rounded-md bg-amber-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-amber-600"
          >
            Open Map Vote
          </button>
        )}
        {gameState === 'GAME_OVER' && (
          <div className="rounded-md bg-slate-800 px-3 py-2 text-center text-sm font-semibold text-red-400">
            Game Over
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminDmControlPanel
