import { FormEvent, useState } from 'react'

import { Link, navigate, routes } from '@redwoodjs/router'
import { Metadata, useMutation } from '@redwoodjs/web'
import { toast } from '@redwoodjs/web/toast'

import { Button, Card, Input, Select } from 'src/components/ui'
import {
  CHARACTER_TEMPLATES,
  RACE_OPTIONS,
  type CharacterTemplate,
} from 'src/lib/characterTemplates'

const CREATE_MY_CHARACTER_MUTATION = gql`
  mutation CreateMyCharacterMutation($input: CreateCharacterSheetInput!) {
    createMyCharacter(input: $input) {
      id
      name
      class
      race
    }
  }
`

const CharacterCreatorPage = () => {
  const [name, setName] = useState('')
  const [race, setRace] = useState('Human')
  const [className, setClassName] = useState('Fighter')
  const [generationMode, setGenerationMode] = useState<'4d6' | 'point-buy'>(
    '4d6'
  )
  const [selectedTemplate, setSelectedTemplate] =
    useState<CharacterTemplate | null>(null)

  const [createMyCharacter, { loading }] = useMutation(
    CREATE_MY_CHARACTER_MUTATION
  )

  const applyTemplate = (template: CharacterTemplate) => {
    setSelectedTemplate(template)
    setName(template.name)
    setRace(template.race)
    setClassName(template.class)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    try {
      await createMyCharacter({
        variables: {
          input: {
            name: name.trim(),
            race,
            class: className,
            generationMode,
            equipment: '[]',
            features: '[]',
            proficiencies: '[]',
            savingThrows: '[]',
            spells: '[]',
          },
        },
      })
      toast.success('Character created!')
      navigate(routes.playerDashboard())
    } catch {
      toast.error('Failed to create character')
    }
  }

  return (
    <>
      <Metadata
        title="Character Creator"
        description="Create a new character to join lobbies"
      />
      <main className="mx-auto min-h-screen max-w-4xl px-4 py-8 sm:px-6">
        <header className="mb-6">
          <Link
            to={routes.playerDashboard()}
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            &larr; Back to Dashboard
          </Link>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">
            Character Creator
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Choose a template or build a custom character. Save to use in
            lobbies.
          </p>
        </header>

        <section className="mb-8">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Quick Templates
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CHARACTER_TEMPLATES.map((template) => (
              <button
                key={template.class}
                type="button"
                onClick={() => applyTemplate(template)}
                className={`rounded-xl border p-4 text-left transition ${
                  selectedTemplate?.class === template.class
                    ? 'border-blue-500 bg-blue-50 shadow-md'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                }`}
              >
                <img
                  src={template.imagePath}
                  alt=""
                  className="mb-3 h-24 w-full rounded-lg object-cover"
                />
                <p className="font-semibold text-slate-900">{template.class}</p>
                <p className="text-sm text-slate-600">
                  {template.race} &middot; {template.name}
                </p>
              </button>
            ))}
          </div>
        </section>

        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Customize Character
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Character Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter name"
              required
            />
            <Select
              label="Race"
              options={RACE_OPTIONS.map((r) => ({ value: r, label: r }))}
              value={race}
              onChange={(e) => setRace(e.target.value)}
            />
            <Select
              label="Class"
              options={CHARACTER_TEMPLATES.map((t) => ({
                value: t.class,
                label: t.class,
              }))}
              value={className}
              onChange={(e) => setClassName(e.target.value)}
            />
            <Select
              label="Ability Generation"
              options={[
                { value: '4d6', label: '4d6 drop lowest' },
                { value: 'point-buy', label: 'Point buy preset' },
              ]}
              value={generationMode}
              onChange={(e) =>
                setGenerationMode(e.target.value as '4d6' | 'point-buy')
              }
            />
            <div className="flex gap-2 pt-4">
              <Button type="submit" disabled={!name.trim() || loading}>
                {loading ? 'Saving...' : 'Save Character'}
              </Button>
              <Link to={routes.playerDashboard()}>
                <Button type="button" variant="secondary">
                  Cancel
                </Button>
              </Link>
            </div>
          </form>
        </Card>
      </main>
    </>
  )
}

export default CharacterCreatorPage
