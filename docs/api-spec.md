# API Spec

## GraphQL Highlights

### Campaigns
- `createCampaignFromDescriptor(input)` -> creates canonical campaign JSON after sanitization + schema validation.
- `exportCampaignJson(id)` -> returns canonical campaign payload.

### Lobbies
- `createCampaignLobby(input)` -> creates lobby with join code and QR.
- `joinLobby(input)` -> joins a player to lobby.
- `setLobbyReady(lobbyPlayerId, ready)` -> toggles ready status.
- `startLobbyGame(lobbyId)` -> starts tavern phase and creates authoritative session.

### Characters
- `rollAbilityArray` -> six ability scores from 4d6 drop lowest.
- `createCharacterSheet(input)` -> server-derived HP/AC/modifiers and sheet persistence.

### Sessions and Actions
- `castMapVote(input)` -> records vote in map phase.
- `resolveMapVote(sessionId)` -> deterministic winning location, secure tie-break.
- `requestAction(input)` -> authoritative action event creation.
- `replaySession(sessionId)` -> signed replay timeline.

## REST Endpoint

- `POST /characters`
  - creates character sheet with server-side derivations
- `GET /characters?playerId=<id>`
  - lists characters
