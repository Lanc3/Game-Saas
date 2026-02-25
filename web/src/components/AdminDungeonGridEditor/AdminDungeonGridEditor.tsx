interface PlacedEntity {
  id: string
  type: 'light' | 'enemy' | 'trap' | 'door' | 'room'
  x: number
  y: number
}

interface AdminDungeonGridEditorProps {
  entities: PlacedEntity[]
  onAddEntity: (type: PlacedEntity['type']) => void
}

const AdminDungeonGridEditor = ({
  entities,
  onAddEntity,
}: AdminDungeonGridEditorProps) => {
  return (
    <div aria-label="Dungeon grid editor">
      <h3>Dungeon Grid Editor</h3>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {(['light', 'enemy', 'trap', 'door', 'room'] as const).map((type) => (
          <button key={type} type="button" onClick={() => onAddEntity(type)}>
            Add {type}
          </button>
        ))}
      </div>
      <ul>
        {entities.map((entity) => (
          <li key={entity.id}>
            {entity.type} @ ({entity.x},{entity.y})
          </li>
        ))}
      </ul>
    </div>
  )
}

export default AdminDungeonGridEditor
