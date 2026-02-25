import Phaser from 'phaser'

export type HighlightType = 'movement' | 'attack' | 'spell' | 'spawn'

const HIGHLIGHT_COLORS: Record<HighlightType, { fill: number; alpha: number }> = {
  movement: { fill: 0x3b82f6, alpha: 0.25 },
  attack: { fill: 0xef4444, alpha: 0.25 },
  spell: { fill: 0xf59e0b, alpha: 0.25 },
  spawn: { fill: 0x22c55e, alpha: 0.3 },
}

export class GridHighlight {
  private highlights: Phaser.GameObjects.Rectangle[] = []
  private readonly tileWidth = 64
  private readonly tileHeight = 32

  constructor(private scene: Phaser.Scene) {}

  showCells(
    cells: { x: number; y: number }[],
    type: HighlightType = 'movement',
    interactive = false,
    onClick?: (x: number, y: number) => void
  ) {
    this.clear()
    const { fill, alpha } = HIGHLIGHT_COLORS[type]

    cells.forEach((cell) => {
      const isoX = (cell.x - cell.y) * (this.tileWidth / 2)
      const isoY = (cell.x + cell.y) * (this.tileHeight / 2)

      const rect = this.scene.add
        .rectangle(isoX, isoY, this.tileWidth - 4, this.tileHeight - 4, fill, alpha)
        .setOrigin(0.5, 0.5)
        .setStrokeStyle(1, fill, 0.6)
        .setDepth(5)

      if (interactive && onClick) {
        rect.setInteractive({ useHandCursor: true })
        rect.on('pointerdown', () => onClick(cell.x, cell.y))
        rect.on('pointerover', () => rect.setAlpha(alpha + 0.2))
        rect.on('pointerout', () => rect.setAlpha(alpha))
      }

      this.highlights.push(rect)
    })
  }

  showMovementRange(
    centerX: number,
    centerY: number,
    rangeCells: number,
    gridWidth: number,
    gridHeight: number,
    obstacles: Set<string>,
    onClick?: (x: number, y: number) => void
  ) {
    const cells: { x: number; y: number }[] = []
    for (let dx = -rangeCells; dx <= rangeCells; dx++) {
      for (let dy = -rangeCells; dy <= rangeCells; dy++) {
        const dist = Math.abs(dx) + Math.abs(dy)
        if (dist === 0 || dist > rangeCells) continue
        const nx = centerX + dx
        const ny = centerY + dy
        if (nx < 0 || ny < 0 || nx >= gridWidth || ny >= gridHeight) continue
        if (obstacles.has(`${nx},${ny}`)) continue
        cells.push({ x: nx, y: ny })
      }
    }
    this.showCells(cells, 'movement', true, onClick)
  }

  showAttackRange(
    centerX: number,
    centerY: number,
    rangeCells: number,
    gridWidth: number,
    gridHeight: number,
    onClick?: (x: number, y: number) => void
  ) {
    const cells: { x: number; y: number }[] = []
    for (let dx = -rangeCells; dx <= rangeCells; dx++) {
      for (let dy = -rangeCells; dy <= rangeCells; dy++) {
        const dist = Math.abs(dx) + Math.abs(dy)
        if (dist === 0 || dist > rangeCells) continue
        const nx = centerX + dx
        const ny = centerY + dy
        if (nx < 0 || ny < 0 || nx >= gridWidth || ny >= gridHeight) continue
        cells.push({ x: nx, y: ny })
      }
    }
    this.showCells(cells, 'attack', true, onClick)
  }

  showPath(path: { x: number; y: number }[]) {
    path.forEach((cell, i) => {
      const isoX = (cell.x - cell.y) * (this.tileWidth / 2)
      const isoY = (cell.x + cell.y) * (this.tileHeight / 2)

      const dot = this.scene.add
        .circle(isoX, isoY, 4, 0x3b82f6, 0.6)
        .setDepth(6)

      this.scene.tweens.add({
        targets: dot,
        alpha: 0.3,
        duration: 500,
        delay: i * 60,
        yoyo: true,
        repeat: -1,
      })

      this.highlights.push(dot as unknown as Phaser.GameObjects.Rectangle)
    })
  }

  clear() {
    this.highlights.forEach((h) => h.destroy())
    this.highlights = []
  }
}
