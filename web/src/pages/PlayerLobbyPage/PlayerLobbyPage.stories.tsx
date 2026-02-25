import type { Meta, StoryObj } from '@storybook/react'

import PlayerLobbyPage from './PlayerLobbyPage'

const meta: Meta<typeof PlayerLobbyPage> = {
  component: PlayerLobbyPage,
}

export default meta

type Story = StoryObj<typeof PlayerLobbyPage>

export const Primary: Story = {}
