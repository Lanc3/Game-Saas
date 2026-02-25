import type { Meta, StoryObj } from '@storybook/react'

import AdminCampaignBuilderPage from './AdminCampaignBuilderPage'

const meta: Meta<typeof AdminCampaignBuilderPage> = {
  component: AdminCampaignBuilderPage,
}

export default meta

type Story = StoryObj<typeof AdminCampaignBuilderPage>

export const Primary: Story = {}
