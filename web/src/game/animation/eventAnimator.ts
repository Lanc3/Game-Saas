import type Phaser from 'phaser'

interface GameEventMessage {
  type: string
  payload: Record<string, unknown>
}

export class EventAnimator {
  constructor(private readonly scene: Phaser.Scene) {}

  animate(event: GameEventMessage) {
    switch (event.type) {
      case 'ATTACK':
        this.animateAttack(event.payload)
        break
      case 'MOVE':
        this.animateMove(event.payload)
        break
      case 'CAST_SPELL':
        this.animateSpell(event.payload)
        break
      case 'DODGE':
        this.animateDodge(event.payload)
        break
      case 'DASH':
        this.animateDash(event.payload)
        break
      default:
        break
    }
  }

  private animateAttack(payload: Record<string, unknown>) {
    const x = Number(payload.x ?? payload.targetX ?? 0)
    const y = Number(payload.y ?? payload.targetY ?? 0)
    const isoX = (x - y) * 32
    const isoY = (x + y) * 16

    const hit = payload.attack
      ? (payload.attack as Record<string, unknown>).isHit
      : true
    const critical = payload.attack
      ? (payload.attack as Record<string, unknown>).isCritical
      : false

    if (hit) {
      const color = critical ? 0xfbbf24 : 0xe35b5b
      const pulse = this.scene.add.circle(isoX, isoY, critical ? 22 : 18, color, 0.7)
      pulse.setDepth(20)
      this.scene.tweens.add({
        targets: pulse,
        scale: critical ? 3 : 2,
        alpha: 0,
        duration: critical ? 350 : 260,
        onComplete: () => pulse.destroy(),
      })

      if (critical) {
        this.scene.cameras.main.shake(150, 0.003)
      }
    } else {
      const missText = this.scene.add
        .text(isoX, isoY - 10, 'Miss', {
          fontSize: '11px',
          color: '#94a3b8',
          fontStyle: 'bold',
        })
        .setOrigin(0.5)
        .setDepth(20)
      this.scene.tweens.add({
        targets: missText,
        y: isoY - 35,
        alpha: 0,
        duration: 700,
        onComplete: () => missText.destroy(),
      })
    }
  }

  private animateMove(payload: Record<string, unknown>) {
    const x = Number(payload.newX ?? payload.targetX ?? 0)
    const y = Number(payload.newY ?? payload.targetY ?? 0)
    const isoX = (x - y) * 32
    const isoY = (x + y) * 16

    const trail = this.scene.add.circle(isoX, isoY, 6, 0x3b82f6, 0.4)
    trail.setDepth(4)
    this.scene.tweens.add({
      targets: trail,
      alpha: 0,
      scale: 0.5,
      duration: 600,
      onComplete: () => trail.destroy(),
    })
  }

  private animateSpell(payload: Record<string, unknown>) {
    const x = Number(payload.targetX ?? 0)
    const y = Number(payload.targetY ?? 0)
    const isoX = (x - y) * 32
    const isoY = (x + y) * 16

    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI * 2 * i) / 6
      const particle = this.scene.add.circle(isoX, isoY, 3, 0x7c3aed, 0.8)
      particle.setDepth(20)
      this.scene.tweens.add({
        targets: particle,
        x: isoX + Math.cos(angle) * 30,
        y: isoY + Math.sin(angle) * 20,
        alpha: 0,
        duration: 500,
        delay: i * 30,
        onComplete: () => particle.destroy(),
      })
    }
  }

  private animateDodge(payload: Record<string, unknown>) {
    const x = Number(payload.x ?? 0)
    const y = Number(payload.y ?? 0)
    const isoX = (x - y) * 32
    const isoY = (x + y) * 16

    const shield = this.scene.add.circle(isoX, isoY, 14, 0x6366f1, 0.5)
    shield.setDepth(20)
    this.scene.tweens.add({
      targets: shield,
      scale: 1.5,
      alpha: 0,
      duration: 400,
      onComplete: () => shield.destroy(),
    })
  }

  private animateDash(payload: Record<string, unknown>) {
    const x = Number(payload.x ?? 0)
    const y = Number(payload.y ?? 0)
    const isoX = (x - y) * 32
    const isoY = (x + y) * 16

    const wind = this.scene.add.circle(isoX, isoY, 10, 0x06b6d4, 0.4)
    wind.setDepth(20)
    this.scene.tweens.add({
      targets: wind,
      scaleX: 3,
      scaleY: 0.5,
      alpha: 0,
      duration: 350,
      onComplete: () => wind.destroy(),
    })
  }
}
