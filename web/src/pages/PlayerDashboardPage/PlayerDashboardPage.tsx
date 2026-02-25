import { useState } from 'react'

import { Link, routes } from '@redwoodjs/router'
import { Metadata, useQuery } from '@redwoodjs/web'

import { useAuth } from 'src/auth'
import JoinLobbyModal from 'src/components/JoinLobbyModal/JoinLobbyModal'
import { Button, Card, Modal, Tabs } from 'src/components/ui'
import { CHARACTER_TEMPLATES } from 'src/lib/characterTemplates'

const PLAYER_DASHBOARD_QUERY = gql`
  query PlayerDashboardQuery {
    lobbies {
      id
      sessionCode
      state
      currentPhase
      players {
        id
      }
      minPlayers
      maxPlayers
    }
    myCharacters {
      id
      name
      race
      class
    }
  }
`

function getClassImagePath(className: string): string {
  const template = CHARACTER_TEMPLATES.find(
    (t) => t.class.toLowerCase() === className.toLowerCase()
  )
  return template?.imagePath ?? '/images/characters/fighter.svg'
}

const PlayerDashboardPage = () => {
  const { currentUser } = useAuth()
  const [activeTab, setActiveTab] = useState<'characters' | 'lobbies'>(
    'lobbies'
  )
  const [joinModalLobby, setJoinModalLobby] = useState<{
    id: number
    sessionCode: string
  } | null>(null)
  const [noCharacterPromptLobby, setNoCharacterPromptLobby] = useState<{
    sessionCode: string
  } | null>(null)

  const { data, loading, error } = useQuery(PLAYER_DASHBOARD_QUERY, {
    pollInterval: 5000,
  })

  const characters = data?.myCharacters ?? []
  const lobbies = data?.lobbies ?? []
  const hasCharacters = characters.length > 0

  const handleJoinClick = (lobby: { id: number; sessionCode: string }) => {
    if (hasCharacters) {
      setJoinModalLobby(lobby)
    } else {
      setNoCharacterPromptLobby({ sessionCode: lobby.sessionCode })
    }
  }

  const displayName =
    (currentUser?.displayName as string) ||
    (currentUser?.email as string) ||
    'Player'
  const userId =
    typeof currentUser?.id === 'number' ? currentUser.id : undefined

  const characterCreatorTabContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">
          Your Characters
        </h2>
        <Link to={routes.characterCreator()}>
          <Button>Create Character</Button>
        </Link>
      </div>

      {characters.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-slate-600">
            You don&apos;t have any characters yet. Create one to join lobbies.
          </p>
          <Link to={routes.characterCreator()} className="mt-4 inline-block">
            <Button>Create Your First Character</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {characters.map((char) => (
            <Card key={char.id} className="overflow-hidden p-0">
              <div className="flex items-center gap-4 p-4">
                <img
                  src={getClassImagePath(char.class)}
                  alt=""
                  className="h-16 w-16 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900">{char.name}</p>
                  <p className="text-sm text-slate-600">
                    {char.race} {char.class}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )

  const lobbiesTabContent = (
    <div className="space-y-4">
      {loading && <p className="text-sm text-slate-600">Loading lobbies...</p>}
      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          Unable to load lobbies right now.
        </p>
      )}

      {!loading && !error && lobbies.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {lobbies.map((lobby) => (
            <Card key={lobby.id} className="p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Session Code
              </p>
              <h3 className="mt-1 text-xl font-semibold text-slate-900">
                {lobby.sessionCode}
              </h3>
              <div className="mt-3 space-y-1 text-sm text-slate-600">
                <p>
                  <span className="font-medium text-slate-800">State:</span>{' '}
                  {lobby.state}
                </p>
                <p>
                  <span className="font-medium text-slate-800">Phase:</span>{' '}
                  {lobby.currentPhase}
                </p>
                <p>
                  <span className="font-medium text-slate-800">Players:</span>{' '}
                  {lobby.players.length}/{lobby.maxPlayers} (min{' '}
                  {lobby.minPlayers})
                </p>
              </div>
              <Button className="mt-4" onClick={() => handleJoinClick(lobby)}>
                Join
              </Button>
            </Card>
          ))}
        </div>
      )}

      {!loading && !error && lobbies.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-slate-600">
            No lobbies are available yet. Check back after an admin starts one.
          </p>
        </Card>
      )}

      {noCharacterPromptLobby && (
        <Modal
          isOpen={true}
          onClose={() => setNoCharacterPromptLobby(null)}
          title="Create a Character First"
        >
          <div className="px-5 py-4">
            <p className="text-sm text-slate-600">
              You need at least one character to join a lobby. Create one in the
              Character Creator, then come back to join.
            </p>
            <div className="mt-6 flex gap-2">
              <Button
                variant="secondary"
                onClick={() => setNoCharacterPromptLobby(null)}
              >
                Cancel
              </Button>
              <Link to={routes.characterCreator()}>
                <Button>Go to Character Creator</Button>
              </Link>
            </div>
          </div>
        </Modal>
      )}

      {joinModalLobby && (
        <JoinLobbyModal
          isOpen={!!joinModalLobby}
          onClose={() => setJoinModalLobby(null)}
          lobby={joinModalLobby}
          characters={characters}
          playerName={displayName}
          userId={userId}
        />
      )}
    </div>
  )

  return (
    <>
      <Metadata
        title="Player Dashboard"
        description="Manage characters and join lobbies"
      />
      <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-6">
        <header className="mb-6">
          <h1 className="text-3xl font-semibold text-slate-900">
            Player Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create characters and join lobbies to start playing.
          </p>
        </header>

        <Tabs
          tabs={[
            {
              id: 'characters',
              label: 'Character Creator',
              content: characterCreatorTabContent,
            },
            { id: 'lobbies', label: 'Lobbies', content: lobbiesTabContent },
          ]}
          activeId={activeTab}
          onChange={(id) => setActiveTab(id as 'characters' | 'lobbies')}
        />
      </main>
    </>
  )
}

export default PlayerDashboardPage
