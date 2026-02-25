# Realtime Message Contract

## Client -> Server

- `lobby:join`
  - payload: `{ sessionId, playerId, playerName }`
- `game:start`
  - payload: `{ lobbyId }` (admin only)
- `action:request`
  - payload: `{ actionType, params }`
- `map:vote`
  - payload: `{ sessionId, voterId, locationKey }`

## Server -> Client

- `lobby:state`
  - full lobby snapshot
- `action:resolve`
  - `{ ok, actionType, error? }`
- `game:event`
  - `{ seq, type, payload }` signed in event log

## Security Notes

- No client RNG is accepted.
- Damage/HP outcomes must come from authoritative server events.
- Admin-only actions are checked by role.
