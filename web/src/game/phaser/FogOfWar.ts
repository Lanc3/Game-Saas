import Phaser from 'phaser'

export class FogOfWar {
  private fogTiles: Phaser.GameObjects.Rectangle[] = []
  private revealedCells = new Set<string>()
  private readonly tileWidth = 64
  private readonly tileHeight = 32

  constructor(private scene: Phaser.Scene) {}

  initFog(gridWidth: number, gridHeight: number) {
    this.clear()
    for (let x = 0; x < gridWidth; x++) {
      for (let y = 0; y < gridHeight; y++) {
        const isoX = (x - y) * (this.tileWidth / 2)
        const isoY = (x + y) * (this.tileHeight / 2)
        const fog = this.scene.add
          .rectangle(
            isoX,
            isoY,
            this.tileWidth,
            this.tileHeight,
            0x0a0a0a,
            0.9
          )
          .setOrigin(0.5)
          .setDepth(50)
        this.fogTiles.push(fog)
      }
    }
  }

  revealAroundPoint(
    gridX: number,
    gridY: number,
    radius: number,
    gridWidth: number
  ) {
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dy = -radius; dy <= radius; dy++) {
        if (Math.abs(dx) + Math.abs(dy) > radius) continue
        const nx = gridX + dx
        const ny = gridY + dy
        const key = `${nx},${ny}`
        if (this.revealedCells.has(key)) continue
        this.revealedCells.add(key)

        const idx = nx * gridWidth + ny
        const fog = this.fogTiles[idx]
        if (fog) {
          this.scene.tweens.add({
            targets: fog,
            alpha: 0,
            duration: 300,
          })
        }
      }
    }
  }

  revealCells(cells: { x: number; y: number }[], gridWidth: number) {
    cells.forEach((cell) =>
      this.revealAroundPoint(cell.x, cell.y, 0, gridWidth)
    )
  }

  revealAll() {
    this.fogTiles.forEach((fog) => {
      this.scene.tweens.add({
        targets: fog,
        alpha: 0,
        duration: 200,
      })
    })
  }

  clear() {
    this.fogTiles.forEach((f) => f.destroy())
    this.fogTiles = []
    this.revealedCells.clear()
  }
}
