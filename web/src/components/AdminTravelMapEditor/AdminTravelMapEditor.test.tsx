import { render } from '@redwoodjs/testing/web'

import AdminTravelMapEditor from './AdminTravelMapEditor'

//   Improve this test with help from the Redwood Testing Doc:
//    https://redwoodjs.com/docs/testing#testing-components

describe('AdminTravelMapEditor', () => {
  it('renders successfully', () => {
    expect(() => {
      render(<AdminTravelMapEditor />)
    }).not.toThrow()
  })
})
