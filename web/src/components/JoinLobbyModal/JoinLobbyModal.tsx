import { useState } from 'react'

import { navigate, routes } from '@redwoodjs/router'
import { useMutation } from '@redwoodjs/web'
import { toast } from '@redwoodjs/web/toast'

import { Button, Modal } from 'src/components/ui'
import { CHARACTER_TEMPLATES } from 'src/lib/characterTemplates'

const JOIN_LOBBY_MUTATION = gql`
  mutation JoinLobbyMutation($input: JoinLobbyInput!) {
    joinLobby(input: $input) {
      id
      lobbyId
      playerName
      ready
    }
  }
`

type Character = {
  id: number
  name: string
  race: string
  class: string
}

function getClassImagePath(className: string): string {
  const template = CHARACTER_TEMPLATES.find(
    (t) => t.class.toLowerCase() === className.toLowerCase()
  )
  return template?.imagePath ?? '/images/characters/fighter.svg'
}

interface JoinLobbyModalProps {
  isOpen: boolean
  onClose: () => void
  lobby: {
    sessionCode: string
    id: number
  }
  characters: Character[]
  playerName: string
  userId?: number
}

const JoinLobbyModal = ({
  isOpen,
  onClose,
  lobby,
  characters,
  playerName,
  userId,
}: JoinLobbyModalProps) => {
  const [selectedCharacterId, setSelectedCharacterId] = useState<number | null>(
    () => characters[0]?.id ?? null
  )
  const [joinLobby, { loading }] = useMutation(JOIN_LOBBY_MUTATION)

  const handleJoin = async () => {
    if (!selectedCharacterId) return
    try {
      await joinLobby({
        variables: {
          input: {
            sessionCode: lobby.sessionCode,
            playerName,
            userId,
            characterId: selectedCharacterId,
          },
        },
      })
      toast.success('Joined lobby')
      onClose()
      navigate(routes.playerLobby({ sessionCode: lobby.sessionCode }))
    } catch {
      toast.error('Failed to join lobby')
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Select Character">
      <div className="px-5 py-4">
        <p className="mb-4 text-sm text-slate-600">
          Choose which character to join with in lobby {lobby.sessionCode}.
        </p>
        <ul className="space-y-2">
          {characters.map((char) => (
            <li key={char.id}>
              <button
                type="button"
                onClick={() => setSelectedCharacterId(char.id)}
                className={`flex w-full items-center gap-4 rounded-lg border p-3 text-left transition ${
                  selectedCharacterId === char.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <img
                  src={getClassImagePath(char.class)}
                  alt=""
                  className="h-12 w-12 rounded-lg object-cover"
                />
                <div>
                  <p className="font-semibold text-slate-900">{char.name}</p>
                  <p className="text-sm text-slate-600">
                    {char.race} {char.class}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleJoin}
            disabled={!selectedCharacterId || loading}
          >
            {loading ? 'Joining...' : 'Join Lobby'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export default JoinLobbyModal
