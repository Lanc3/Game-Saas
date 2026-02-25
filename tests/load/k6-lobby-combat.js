import http from 'k6/http'
import { check, sleep } from 'k6'

export const options = {
  scenarios: {
    lobby_and_actions: {
      executor: 'constant-vus',
      vus: 200,
      duration: '60s',
    },
  },
}

const WEB_URL = __ENV.WEB_URL || 'http://localhost:8910'
const API_URL = __ENV.API_URL || 'http://localhost:8911'

export default function () {
  const sessionCode = 'LOADTEST1'
  const joinRes = http.post(`${API_URL}/graphql`, JSON.stringify({
    query: `
      mutation Join($input: JoinLobbyInput!) {
        joinLobby(input: $input) { id playerName ready }
      }
    `,
    variables: {
      input: {
        sessionCode,
        playerName: `load-${__VU}-${__ITER}`,
      },
    },
  }), {
    headers: { 'Content-Type': 'application/json' },
  })

  check(joinRes, { 'join lobby responded': (r) => r.status < 500 })

  const lobbyRes = http.get(`${WEB_URL}/play/${sessionCode}`)
  check(lobbyRes, { 'player lobby page loads': (r) => r.status === 200 })
  sleep(1)
}
