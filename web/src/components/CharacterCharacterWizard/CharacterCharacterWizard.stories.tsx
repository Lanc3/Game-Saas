// Pass props to your component by passing an `args` object to your story
//
// ```tsx
// export const Primary: Story = {
//  args: {
//    propName: propValue
//  }
// }
// ```
//
// See https://storybook.js.org/docs/7/writing-stories/args

import type { Meta, StoryObj } from '@storybook/react'

import CharacterCharacterWizard from './CharacterCharacterWizard'

const meta: Meta<typeof CharacterCharacterWizard> = {
  component: CharacterCharacterWizard,
  tags: ['autodocs'],
}

export default meta

type Story = StoryObj<typeof CharacterCharacterWizard>

export const Primary: Story = {}
