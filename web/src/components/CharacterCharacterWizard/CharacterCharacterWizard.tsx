import { FormEvent, useMemo, useState } from 'react'

import { Button, Input, Select } from 'src/components/ui'
import { RACE_OPTIONS } from 'src/lib/characterTemplates'

interface CharacterCharacterWizardProps {
  onSubmit: (payload: {
    name: string
    race: string
    className: string
    generationMode: '4d6' | 'point-buy'
  }) => Promise<void> | void
}

const CLASS_OPTIONS = [
  { value: 'Fighter', label: 'Fighter' },
  { value: 'Cleric', label: 'Cleric' },
  { value: 'Rogue', label: 'Rogue' },
  { value: 'Wizard', label: 'Wizard' },
]

const CharacterCharacterWizard = ({
  onSubmit,
}: CharacterCharacterWizardProps) => {
  const [name, setName] = useState('')
  const [race, setRace] = useState('Human')
  const [className, setClassName] = useState('Fighter')
  const [generationMode, setGenerationMode] = useState<'4d6' | 'point-buy'>(
    '4d6'
  )

  const submitDisabled = useMemo(() => !name.trim(), [name])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    await onSubmit({ name, race, className, generationMode })
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Character creation wizard"
      className="space-y-4"
    >
      <Input
        label="Name"
        id="char-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Character name"
      />
      <Select
        label="Race"
        id="char-race"
        options={RACE_OPTIONS.map((r) => ({ value: r, label: r }))}
        value={race}
        onChange={(e) => setRace(e.target.value)}
      />
      <Select
        label="Class"
        id="char-class"
        options={CLASS_OPTIONS}
        value={className}
        onChange={(e) => setClassName(e.target.value)}
      />
      <Select
        label="Ability Generation"
        id="char-mode"
        options={[
          { value: '4d6', label: '4d6 drop lowest' },
          { value: 'point-buy', label: 'Point buy preset' },
        ]}
        value={generationMode}
        onChange={(e) =>
          setGenerationMode(e.target.value as '4d6' | 'point-buy')
        }
      />
      <Button type="submit" disabled={submitDisabled}>
        Save Character
      </Button>
    </form>
  )
}

export default CharacterCharacterWizard
