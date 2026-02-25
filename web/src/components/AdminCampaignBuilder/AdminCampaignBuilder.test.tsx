import { render } from '@redwoodjs/testing/web'

import AdminCampaignBuilder from './AdminCampaignBuilder'

//   Improve this test with help from the Redwood Testing Doc:
//    https://redwoodjs.com/docs/testing#testing-components

describe('AdminCampaignBuilder', () => {
  it('renders successfully', () => {
    expect(() => {
      render(<AdminCampaignBuilder />)
    }).not.toThrow()
  })
})
