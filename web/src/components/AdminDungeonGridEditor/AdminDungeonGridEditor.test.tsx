import { render } from '@redwoodjs/testing/web'

import AdminDungeonGridEditor from './AdminDungeonGridEditor'

//   Improve this test with help from the Redwood Testing Doc:
//    https://redwoodjs.com/docs/testing#testing-components

describe('AdminDungeonGridEditor', () => {
  it('renders successfully', () => {
    expect(() => {
      render(<AdminDungeonGridEditor />)
    }).not.toThrow()
  })
})
