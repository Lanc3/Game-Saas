import Phaser from 'phaser'

export class LightingLayer {
  constructor(private readonly scene: Phaser.Scene) {}

  applyAmbientDarkFantasy() {
    // Diablo II-inspired atmosphere: dark base with warm highlights.
    const overlay = this.scene.add.rectangle(0, 0, 4000, 4000, 0x0f0d12, 0.45)
    overlay.setOrigin(0.5, 0.5)
    overlay.setBlendMode(Phaser.BlendModes.MULTIPLY)
  }

  addPointLight(x: number, y: number, radius = 90, color = 0xffc673) {
    const glow = this.scene.add.circle(x, y, radius, color, 0.12)
    glow.setBlendMode(Phaser.BlendModes.ADD)
  }
}
