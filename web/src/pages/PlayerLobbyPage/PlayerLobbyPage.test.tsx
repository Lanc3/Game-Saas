import { render } from '@redwoodjs/testing/web'

import PlayerLobbyPage from './PlayerLobbyPage'

//   Improve this test with help from the Redwood Testing Doc:
//   https://redwoodjs.com/docs/testing#testing-pages-layouts

describe('PlayerLobbyPage', () => {
  it('renders successfully', () => {
    expect(() => {
      render(<PlayerLobbyPage sessionCode={'42'} />)
    }).not.toThrow()
  })
})
