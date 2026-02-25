import Phaser from 'phaser'

import { classToVariant } from 'src/game/phaser/SpriteLoader'

export interface PlayerTokenData {
  id: string
  name: string
  charClass: string
  gridX: number
  gridY: number
  hpCurrent: number
  hpMax: number
  isActive: boolean
  variantIndex?: number
}

export class PlayerToken {
  private container: Phaser.GameObjects.Container
  private sprite: Phaser.GameObjects.Sprite
  private label: Phaser.GameObjects.Text
  private hpBar: Phaser.GameObjects.Rectangle
  private hpBarBg: Phaser.GameObjects.Rectangle
  private glowCircle: Phaser.GameObjects.Arc
  readonly id: string
  private variant: number
  private isMoving = false

  private static readonly TILE_W = 64
  private static readonly TILE_H = 32
  private static readonly SPRITE_SCALE = 0.35

  constructor(
    private scene: Phaser.Scene,
    public data: PlayerTokenData
  ) {
    this.id = data.id
    this.variant = data.variantIndex ?? classToVariant(data.charClass)
    const { x: isoX, y: isoY } = PlayerToken.gridToIso(data.gridX, data.gridY)

    this.glowCircle = scene.add.circle(0, 0, 20, 0xfbbf24, 0)

    const idleKey = `male_${this.variant}_idle_0`
    this.sprite = scene.add.sprite(0, -8, idleKey)
    this.sprite.setScale(PlayerToken.SPRITE_SCALE)
    this.sprite.setOrigin(0.5, 0.75)

    if (scene.anims.exists(`male_${this.variant}_idle`)) {
      this.sprite.play(`male_${this.variant}_idle`)
    }

    const initial = data.name.charAt(0).toUpperCase()
    this.label = scene.add
      .text(0, -32, initial, {
        fontSize: '10px',
        color: '#fff',
        fontStyle: 'bold',
        stroke: '#000',
        strokeThickness: 2,
      })
      .setOrigin(0.5)

    this.hpBarBg = scene.add.rectangle(0, 12, 24, 3, 0x333333)
    this.hpBar = scene.add.rectangle(0, 12, 24, 3, 0x22c55e)
    this.updateHpBar()

    this.container = scene.add.container(isoX, isoY, [
      this.glowCircle,
      this.sprite,
      this.label,
      this.hpBarBg,
      this.hpBar,
    ])
    this.container.setDepth(10)

    this.setActive(data.isActive)
  }

  static gridToIso(gx: number, gy: number) {
    return {
      x: (gx - gy) * (PlayerToken.TILE_W / 2),
      y: (gx + gy) * (PlayerToken.TILE_H / 2),
    }
  }

  private faceDirection(fromX: number, fromY: number, toX: number, toY: number) {
    const dx = toX - fromX
    const dy = toY - fromY
    const isoFlip = dx - dy < 0
    this.sprite.setFlipX(isoFlip)
  }

  moveTo(gridX: number, gridY: number, animate = true) {
    const oldX = this.data.gridX
    const oldY = this.data.gridY
    this.data.gridX = gridX
    this.data.gridY = gridY
    const { x: isoX, y: isoY } = PlayerToken.gridToIso(gridX, gridY)

    this.faceDirection(oldX, oldY, gridX, gridY)

    if (animate) {
      this.playRun()
      this.scene.tweens.add({
        targets: this.container,
        x: isoX,
        y: isoY,
        duration: 400,
        ease: 'Power2',
        onComplete: () => {
          if (!this.isMoving) this.playIdle()
        },
      })
    } else {
      this.container.setPosition(isoX, isoY)
    }
  }

  moveAlongPath(
    path: { x: number; y: number }[],
    onComplete?: () => void
  ) {
    if (path.length === 0) {
      onComplete?.()
      return
    }

    this.isMoving = true
    this.playRun()

    const stepDuration = 200
    let stepIndex = 0

    const stepNext = () => {
      if (stepIndex >= path.length) {
        this.isMoving = false
        this.playIdle()
        onComplete?.()
        return
      }

      const target = path[stepIndex]
      this.faceDirection(this.data.gridX, this.data.gridY, target.x, target.y)
      this.data.gridX = target.x
      this.data.gridY = target.y
      const { x: isoX, y: isoY } = PlayerToken.gridToIso(target.x, target.y)

      this.scene.tweens.add({
        targets: this.container,
        x: isoX,
        y: isoY,
        duration: stepDuration,
        ease: 'Linear',
        onComplete: () => {
          stepIndex++
          stepNext()
        },
      })
    }

    stepNext()
  }

  playAttack(targetGX: number, targetGY: number, onComplete?: () => void) {
    this.faceDirection(this.data.gridX, this.data.gridY, targetGX, targetGY)
    const animKey = `male_${this.variant}_attack`
    if (this.scene.anims.exists(animKey)) {
      this.sprite.play(animKey)
      this.sprite.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
        this.playIdle()
        onComplete?.()
      })
    } else {
      onComplete?.()
    }
  }

  private playRun() {
    const animKey = `male_${this.variant}_run`
    if (this.scene.anims.exists(animKey)) {
      this.sprite.play(animKey)
    }
  }

  private playIdle() {
    const animKey = `male_${this.variant}_idle`
    if (this.scene.anims.exists(animKey)) {
      this.sprite.play(animKey)
    }
  }

  setActive(active: boolean) {
    this.data.isActive = active
    this.glowCircle.setAlpha(active ? 0.3 : 0)
    if (active) {
      this.scene.tweens.add({
        targets: this.glowCircle,
        scaleX: 1.3,
        scaleY: 1.3,
        alpha: 0.4,
        duration: 800,
        yoyo: true,
        repeat: -1,
      })
    }
  }

  updateHp(current: number, max: number) {
    this.data.hpCurrent = current
    this.data.hpMax = max
    this.updateHpBar()
  }

  private updateHpBar() {
    const pct = Math.max(0, this.data.hpCurrent / this.data.hpMax)
    this.hpBar.setScale(pct, 1)
    this.hpBar.setX(-12 * (1 - pct))
    if (pct > 0.5) this.hpBar.setFillStyle(0x22c55e)
    else if (pct > 0.25) this.hpBar.setFillStyle(0xeab308)
    else this.hpBar.setFillStyle(0xef4444)
  }

  destroy() {
    this.container.destroy()
  }
}
