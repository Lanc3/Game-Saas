import type { Meta } from '@storybook/react'

import GameMasterPage from './GameMasterPage'

export const generated = () => {
  return <GameMasterPage sessionCode="TEST1234" />
}

export default {
  title: 'Pages/GameMasterPage',
  component: GameMasterPage,
} as Meta<typeof GameMasterPage>
