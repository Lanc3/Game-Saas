interface LocationNode {
  key: string
  name: string
  x: number
  y: number
}

interface TravelPath {
  from: string
  to: string
}

interface AdminTravelMapEditorProps {
  locations: LocationNode[]
  travelPaths: TravelPath[]
  onSelectLocation: (locationKey: string) => void
}

const AdminTravelMapEditor = ({
  locations,
  travelPaths,
  onSelectLocation,
}: AdminTravelMapEditorProps) => {
  return (
    <div aria-label="Travel map editor">
      <h3>Travel Map</h3>
      <div style={{ display: 'grid', gap: '0.5rem' }}>
        {locations.map((location) => (
          <button
            key={location.key}
            type="button"
            onClick={() => onSelectLocation(location.key)}
            style={{ textAlign: 'left' }}
          >
            {location.name} ({location.x},{location.y})
          </button>
        ))}
      </div>
      <small>
        Paths: {travelPaths.map((path) => `${path.from}→${path.to}`).join(', ') || 'none'}
      </small>
    </div>
  )
}

export default AdminTravelMapEditor
