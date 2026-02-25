import Phaser from 'phaser'

const TILE_W = 64
const TILE_H = 32

function gridToIso(gx: number, gy: number) {
  return {
    x: (gx - gy) * (TILE_W / 2),
    y: (gx + gy) * (TILE_H / 2),
  }
}

export class CombatAnimation {
  constructor(private scene: Phaser.Scene) {}

  playAttack(targetX: number, targetY: number, hit: boolean, critical = false) {
    const { x: isoX, y: isoY } = gridToIso(targetX, targetY)

    if (hit) {
      const color = critical ? 0xfbbf24 : 0xef4444
      const radius = critical ? 24 : 16

      const impact = this.scene.add.circle(isoX, isoY, radius, color, 0.8)
      impact.setDepth(20)
      this.scene.tweens.add({
        targets: impact,
        scaleX: critical ? 2.5 : 1.8,
        scaleY: critical ? 2.5 : 1.8,
        alpha: 0,
        duration: critical ? 400 : 300,
        onComplete: () => impact.destroy(),
      })

      if (critical) {
        this.scene.cameras.main.shake(200, 0.005)
      }
    } else {
      const missText = this.scene.add
        .text(isoX, isoY - 10, 'Miss', {
          fontSize: '12px',
          color: '#94a3b8',
          fontStyle: 'bold',
        })
        .setOrigin(0.5)
        .setDepth(20)
      this.scene.tweens.add({
        targets: missText,
        y: isoY - 40,
        alpha: 0,
        duration: 800,
        onComplete: () => missText.destroy(),
      })
    }
  }

  playDamageNumber(targetX: number, targetY: number, damage: number, critical = false) {
    const { x: isoX, y: isoY } = gridToIso(targetX, targetY)
    const color = critical ? '#fbbf24' : '#ef4444'
    const size = critical ? '16px' : '13px'

    const text = this.scene.add
      .text(isoX, isoY - 12, `-${damage}`, {
        fontSize: size,
        color,
        fontStyle: 'bold',
        stroke: '#000',
        strokeThickness: 2,
      })
      .setOrigin(0.5)
      .setDepth(25)

    this.scene.tweens.add({
      targets: text,
      y: isoY - 50,
      alpha: 0,
      duration: 1200,
      ease: 'Power2',
      onComplete: () => text.destroy(),
    })
  }

  playHeal(targetX: number, targetY: number, amount: number) {
    const { x: isoX, y: isoY } = gridToIso(targetX, targetY)

    const glow = this.scene.add.circle(isoX, isoY, 14, 0x22c55e, 0.5)
    glow.setDepth(20)
    this.scene.tweens.add({
      targets: glow,
      scaleX: 2,
      scaleY: 2,
      alpha: 0,
      duration: 500,
      onComplete: () => glow.destroy(),
    })

    const text = this.scene.add
      .text(isoX, isoY - 12, `+${amount}`, {
        fontSize: '13px',
        color: '#22c55e',
        fontStyle: 'bold',
        stroke: '#000',
        strokeThickness: 2,
      })
      .setOrigin(0.5)
      .setDepth(25)

    this.scene.tweens.add({
      targets: text,
      y: isoY - 45,
      alpha: 0,
      duration: 1000,
      onComplete: () => text.destroy(),
    })
  }

  playSpell(
    targetX: number,
    targetY: number,
    color = 0x7c3aed,
    radius = 3
  ) {
    const { x: isoX, y: isoY } = gridToIso(targetX, targetY)

    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8
      const particle = this.scene.add.circle(
        isoX,
        isoY,
        3,
        color,
        0.8
      )
      particle.setDepth(20)

      this.scene.tweens.add({
        targets: particle,
        x: isoX + Math.cos(angle) * radius * 15,
        y: isoY + Math.sin(angle) * radius * 10,
        alpha: 0,
        scaleX: 0.3,
        scaleY: 0.3,
        duration: 600,
        delay: i * 40,
        onComplete: () => particle.destroy(),
      })
    }
  }
}
