export interface GridCell {
  x: number
  y: number
  walkable: boolean
  difficultTerrain: boolean
}

export interface PathResult {
  valid: boolean
  path: { x: number; y: number }[]
  costFeet: number
  reason?: string
}

interface AStarNode {
  x: number
  y: number
  g: number
  h: number
  f: number
  parent: AStarNode | null
}

function heuristic(ax: number, ay: number, bx: number, by: number): number {
  return Math.abs(ax - bx) + Math.abs(ay - by)
}

const DIRECTIONS = [
  { dx: 0, dy: -1 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
  { dx: 1, dy: 0 },
  { dx: -1, dy: -1 },
  { dx: -1, dy: 1 },
  { dx: 1, dy: -1 },
  { dx: 1, dy: 1 },
]

export function findPath(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  grid: GridCell[][],
  occupiedByEnemy: Set<string>,
  gridWidth: number,
  gridHeight: number
): PathResult {
  if (
    toX < 0 || toX >= gridWidth ||
    toY < 0 || toY >= gridHeight
  ) {
    return { valid: false, path: [], costFeet: 0, reason: 'Out of bounds' }
  }

  if (!grid[toY]?.[toX]?.walkable) {
    return { valid: false, path: [], costFeet: 0, reason: 'Destination not walkable' }
  }

  if (occupiedByEnemy.has(`${toX},${toY}`)) {
    return { valid: false, path: [], costFeet: 0, reason: 'Destination occupied by enemy' }
  }

  const openList: AStarNode[] = []
  const closedSet = new Set<string>()

  const startNode: AStarNode = {
    x: fromX,
    y: fromY,
    g: 0,
    h: heuristic(fromX, fromY, toX, toY),
    f: 0,
    parent: null,
  }
  startNode.f = startNode.g + startNode.h
  openList.push(startNode)

  while (openList.length > 0) {
    openList.sort((a, b) => a.f - b.f)
    const current = openList.shift()!
    const key = `${current.x},${current.y}`

    if (current.x === toX && current.y === toY) {
      const path: { x: number; y: number }[] = []
      let node: AStarNode | null = current
      while (node) {
        path.unshift({ x: node.x, y: node.y })
        node = node.parent
      }
      return {
        valid: true,
        path,
        costFeet: computePathCost(path, grid),
      }
    }

    closedSet.add(key)

    for (const dir of DIRECTIONS) {
      const nx = current.x + dir.dx
      const ny = current.y + dir.dy
      const nKey = `${nx},${ny}`

      if (
        nx < 0 || nx >= gridWidth ||
        ny < 0 || ny >= gridHeight ||
        closedSet.has(nKey)
      ) {
        continue
      }

      const cell = grid[ny]?.[nx]
      if (!cell?.walkable) continue

      if (occupiedByEnemy.has(nKey)) continue

      const isDiagonal = dir.dx !== 0 && dir.dy !== 0
      const moveCost = isDiagonal ? 1.5 : 1

      const g = current.g + moveCost
      const h = heuristic(nx, ny, toX, toY)
      const f = g + h

      const existing = openList.find((n) => n.x === nx && n.y === ny)
      if (existing) {
        if (g < existing.g) {
          existing.g = g
          existing.f = f
          existing.parent = current
        }
        continue
      }

      openList.push({ x: nx, y: ny, g, h, f, parent: current })
    }
  }

  return { valid: false, path: [], costFeet: 0, reason: 'No path found' }
}

function computePathCost(
  path: { x: number; y: number }[],
  grid: GridCell[][]
): number {
  let cost = 0
  for (let i = 1; i < path.length; i++) {
    const prev = path[i - 1]
    const curr = path[i]
    const isDiagonal = prev.x !== curr.x && prev.y !== curr.y
    const baseCost = isDiagonal ? 7.5 : 5 // 5ft per cell

    const cell = grid[curr.y]?.[curr.x]
    const terrainMultiplier = cell?.difficultTerrain ? 2 : 1

    cost += baseCost * terrainMultiplier
  }
  return cost
}

export function getReachableCells(
  startX: number,
  startY: number,
  speedFeet: number,
  grid: GridCell[][],
  occupiedByEnemy: Set<string>,
  gridWidth: number,
  gridHeight: number
): { x: number; y: number }[] {
  const maxCells = Math.floor(speedFeet / 5)
  const reachable: { x: number; y: number }[] = []

  for (let dx = -maxCells; dx <= maxCells; dx++) {
    for (let dy = -maxCells; dy <= maxCells; dy++) {
      if (dx === 0 && dy === 0) continue
      const nx = startX + dx
      const ny = startY + dy
      if (nx < 0 || ny < 0 || nx >= gridWidth || ny >= gridHeight) continue

      const result = findPath(
        startX,
        startY,
        nx,
        ny,
        grid,
        occupiedByEnemy,
        gridWidth,
        gridHeight
      )
      if (result.valid && result.costFeet <= speedFeet) {
        reachable.push({ x: nx, y: ny })
      }
    }
  }

  return reachable
}

export function validateMovement(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  speedFeet: number,
  grid: GridCell[][],
  occupiedByEnemy: Set<string>,
  gridWidth: number,
  gridHeight: number
): PathResult {
  const result = findPath(
    fromX,
    fromY,
    toX,
    toY,
    grid,
    occupiedByEnemy,
    gridWidth,
    gridHeight
  )
  if (!result.valid) return result
  if (result.costFeet > speedFeet) {
    return {
      valid: false,
      path: result.path,
      costFeet: result.costFeet,
      reason: `Movement cost ${result.costFeet}ft exceeds remaining ${speedFeet}ft`,
    }
  }
  return result
}

export function buildSimpleGrid(
  width: number,
  height: number,
  walls: Set<string> = new Set(),
  difficultTerrain: Set<string> = new Set()
): GridCell[][] {
  const grid: GridCell[][] = []
  for (let y = 0; y < height; y++) {
    const row: GridCell[] = []
    for (let x = 0; x < width; x++) {
      const key = `${x},${y}`
      row.push({
        x,
        y,
        walkable: !walls.has(key),
        difficultTerrain: difficultTerrain.has(key),
      })
    }
    grid.push(row)
  }
  return grid
}
