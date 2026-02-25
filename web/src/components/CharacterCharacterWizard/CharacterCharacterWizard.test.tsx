import { render } from '@redwoodjs/testing/web'

import CharacterCharacterWizard from './CharacterCharacterWizard'

//   Improve this test with help from the Redwood Testing Doc:
//    https://redwoodjs.com/docs/testing#testing-components

describe('CharacterCharacterWizard', () => {
  it('renders successfully', () => {
    expect(() => {
      render(<CharacterCharacterWizard />)
    }).not.toThrow()
  })
})
