import { useMemo, useState } from 'react'

import AdminDungeonGridEditor from 'src/components/AdminDungeonGridEditor/AdminDungeonGridEditor'
import AdminTravelMapEditor from 'src/components/AdminTravelMapEditor/AdminTravelMapEditor'

const AdminCampaignBuilder = () => {
  const [selectedLocation, setSelectedLocation] = useState('tavern')
  const [entities, setEntities] = useState<
    { id: string; type: 'light' | 'enemy' | 'trap' | 'door' | 'room'; x: number; y: number }[]
  >([{ id: 'entry-room', type: 'room', x: 1, y: 1 }])

  const locations = useMemo(
    () => [
      { key: 'tavern', name: 'Lantern Tavern', x: 5, y: 5 },
      { key: 'cavern', name: 'Whisper Cavern', x: 20, y: 12 },
      { key: 'crypt', name: 'Ashen Crypt', x: 30, y: 25 },
    ],
    []
  )

  const travelPaths = useMemo(
    () => [
      { from: 'tavern', to: 'cavern' },
      { from: 'tavern', to: 'crypt' },
    ],
    []
  )

  const enemyTemplates = useMemo(
    () => [
      { key: 'goblin', cr: '1/4', role: 'skirmisher' },
      { key: 'skeleton', cr: '1/4', role: 'ranged' },
      { key: 'orc', cr: '1/2', role: 'aggressive' },
    ],
    []
  )

  const addEntity = (type: 'light' | 'enemy' | 'trap' | 'door' | 'room') => {
    setEntities((prev) => [
      ...prev,
      {
        id: `${type}-${prev.length + 1}`,
        type,
        x: (prev.length % 6) + 1,
        y: (prev.length % 4) + 1,
      },
    ])
  }

  const exportedJson = JSON.stringify(
    {
      selectedLocation,
      locations,
      travelPaths,
      dungeons: [{ key: selectedLocation, entities }],
    },
    null,
    2
  )

  return (
    <div>
      <h2>Campaign Builder</h2>
      <AdminTravelMapEditor
        locations={locations}
        travelPaths={travelPaths}
        onSelectLocation={setSelectedLocation}
      />
      <AdminDungeonGridEditor entities={entities} onAddEntity={addEntity} />
      <h4>Quick Add Enemy Templates</h4>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {enemyTemplates.map((template) => (
          <button
            key={template.key}
            type="button"
            onClick={() => addEntity('enemy')}
            aria-label={`Add enemy template ${template.key}`}
          >
            {template.key} (CR {template.cr})
          </button>
        ))}
      </div>

      <h4>Phone Preview JSON</h4>
      <pre aria-label="Campaign preview json">{exportedJson}</pre>
    </div>
  )
}

export default AdminCampaignBuilder
