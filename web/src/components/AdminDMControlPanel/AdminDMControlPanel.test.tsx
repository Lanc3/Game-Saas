import { render } from '@redwoodjs/testing/web'

import AdminDmControlPanel from './AdminDmControlPanel'

//   Improve this test with help from the Redwood Testing Doc:
//    https://redwoodjs.com/docs/testing#testing-components

describe('AdminDmControlPanel', () => {
  it('renders successfully', () => {
    expect(() => {
      render(<AdminDmControlPanel />)
    }).not.toThrow()
  })
})
