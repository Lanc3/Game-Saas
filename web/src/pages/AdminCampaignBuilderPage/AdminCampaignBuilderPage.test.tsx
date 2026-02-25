import { render } from '@redwoodjs/testing/web'

import AdminCampaignBuilderPage from './AdminCampaignBuilderPage'

//   Improve this test with help from the Redwood Testing Doc:
//   https://redwoodjs.com/docs/testing#testing-pages-layouts

describe('AdminCampaignBuilderPage', () => {
  it('renders successfully', () => {
    expect(() => {
      render(<AdminCampaignBuilderPage campaignId={'42'} />)
    }).not.toThrow()
  })
})
