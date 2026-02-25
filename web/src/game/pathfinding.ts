export interface GridPoint {
  x: number
  y: number
}

/**
 * BFS shortest path on an isometric grid.
 * Returns the path from start to end (exclusive of start, inclusive of end).
 * Returns empty array if no path exists.
 */
export function findPath(
  start: GridPoint,
  end: GridPoint,
  gridWidth: number,
  gridHeight: number,
  obstacles: Set<string>
): GridPoint[] {
  if (start.x === end.x && start.y === end.y) return []

  const key = (x: number, y: number) => `${x},${y}`

  if (obstacles.has(key(end.x, end.y))) return []
  if (
    end.x < 0 ||
    end.y < 0 ||
    end.x >= gridWidth ||
    end.y >= gridHeight
  )
    return []

  const visited = new Set<string>()
  visited.add(key(start.x, start.y))

  const parent = new Map<string, GridPoint>()
  const queue: GridPoint[] = [{ x: start.x, y: start.y }]

  const directions = [
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: 0, dy: -1 },
  ]

  while (queue.length > 0) {
    const current = queue.shift()!

    for (const dir of directions) {
      const nx = current.x + dir.dx
      const ny = current.y + dir.dy
      const nk = key(nx, ny)

      if (nx < 0 || ny < 0 || nx >= gridWidth || ny >= gridHeight) continue
      if (visited.has(nk)) continue
      if (obstacles.has(nk)) continue

      visited.add(nk)
      parent.set(nk, { x: current.x, y: current.y })

      if (nx === end.x && ny === end.y) {
        const path: GridPoint[] = []
        let cur: GridPoint = { x: nx, y: ny }
        while (cur.x !== start.x || cur.y !== start.y) {
          path.unshift(cur)
          cur = parent.get(key(cur.x, cur.y))!
        }
        return path
      }

      queue.push({ x: nx, y: ny })
    }
  }

  return []
}

/**
 * Calculate the cost in feet for a path (each cell = 5ft).
 */
export function pathCost(path: GridPoint[]): number {
  return path.length * 5
}

/**
 * Get all reachable cells from a center within a range (Manhattan distance).
 */
export function getReachableCells(
  center: GridPoint,
  rangeCells: number,
  gridWidth: number,
  gridHeight: number,
  obstacles: Set<string>
): GridPoint[] {
  const cells: GridPoint[] = []
  const key = (x: number, y: number) => `${x},${y}`

  for (let dx = -rangeCells; dx <= rangeCells; dx++) {
    for (let dy = -rangeCells; dy <= rangeCells; dy++) {
      const dist = Math.abs(dx) + Math.abs(dy)
      if (dist === 0 || dist > rangeCells) continue
      const nx = center.x + dx
      const ny = center.y + dy
      if (nx < 0 || ny < 0 || nx >= gridWidth || ny >= gridHeight) continue
      if (obstacles.has(key(nx, ny))) continue
      cells.push({ x: nx, y: ny })
    }
  }

  return cells
}
