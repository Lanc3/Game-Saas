import Phaser from 'phaser'

export interface IsometricTile {
  x: number
  y: number
  tileIndex: number
}

const TILE_COLORS: Record<number, { fill: number; alpha: number; stroke: number }> = {
  0: { fill: 0x3a3a3a, alpha: 0.5, stroke: 0x202020 },   // empty/floor
  1: { fill: 0x1a1a2e, alpha: 0.8, stroke: 0x111122 },   // wall
  2: { fill: 0x4a3a2a, alpha: 0.6, stroke: 0x332a1a },   // door
  3: { fill: 0x2a4a3a, alpha: 0.5, stroke: 0x1a3a2a },   // grass/nature
  4: { fill: 0x3a3a5a, alpha: 0.5, stroke: 0x2a2a4a },   // stone
  5: { fill: 0x2a3a4a, alpha: 0.4, stroke: 0x1a2a3a },   // water
}

export class IsometricMapLayer {
  private readonly tileWidth = 64
  private readonly tileHeight = 32
  private tiles: Phaser.GameObjects.Rectangle[] = []

  constructor(private readonly scene: Phaser.Scene) {}

  draw(tiles: IsometricTile[]) {
    this.clear()
    tiles.forEach((tile) => {
      const isoX = (tile.x - tile.y) * (this.tileWidth / 2)
      const isoY = (tile.x + tile.y) * (this.tileHeight / 2)

      const colors = TILE_COLORS[tile.tileIndex] ?? TILE_COLORS[0]

      if (tile.tileIndex === 1) {
        const wall = this.scene.add
          .rectangle(isoX, isoY - 8, this.tileWidth - 2, this.tileHeight + 12, colors.fill, colors.alpha)
          .setOrigin(0.5, 0.5)
          .setStrokeStyle(1, colors.stroke, 0.9)
          .setDepth(2)
        this.tiles.push(wall)
        return
      }

      const rect = this.scene.add
        .rectangle(isoX, isoY, this.tileWidth - 2, this.tileHeight - 2, colors.fill, colors.alpha)
        .setOrigin(0.5, 0.5)
        .setStrokeStyle(1, colors.stroke, 0.8)
        .setDepth(1)
      this.tiles.push(rect)
    })
  }

  clear() {
    this.tiles.forEach((t) => t.destroy())
    this.tiles = []
  }
}
