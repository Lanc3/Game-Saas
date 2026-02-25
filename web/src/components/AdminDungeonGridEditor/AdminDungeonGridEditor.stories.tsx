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

import AdminDungeonGridEditor from './AdminDungeonGridEditor'

const meta: Meta<typeof AdminDungeonGridEditor> = {
  component: AdminDungeonGridEditor,
  tags: ['autodocs'],
}

export default meta

type Story = StoryObj<typeof AdminDungeonGridEditor>

export const Primary: Story = {}
