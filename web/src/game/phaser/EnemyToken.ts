import Phaser from 'phaser'

export interface EnemyTokenData {
  id: string
  name: string
  gridX: number
  gridY: number
  hpCurrent: number
  hpMax: number
  variantIndex?: number
}

export class EnemyToken {
  private container: Phaser.GameObjects.Container
  private sprite: Phaser.GameObjects.Sprite
  private label: Phaser.GameObjects.Text
  private hpBar: Phaser.GameObjects.Rectangle
  private hpBarBg: Phaser.GameObjects.Rectangle
  readonly id: string
  private variant: number
  private isMoving = false

  private static readonly TILE_W = 64
  private static readonly TILE_H = 32
  private static readonly SPRITE_SCALE = 0.35

  constructor(
    private scene: Phaser.Scene,
    public data: EnemyTokenData
  ) {
    this.id = data.id
    this.variant = data.variantIndex ?? 6
    const { x: isoX, y: isoY } = EnemyToken.gridToIso(data.gridX, data.gridY)

    const idleKey = `male_${this.variant}_idle_0`
    this.sprite = scene.add.sprite(0, -8, idleKey)
    this.sprite.setScale(EnemyToken.SPRITE_SCALE)
    this.sprite.setOrigin(0.5, 0.75)
    this.sprite.setTint(0xff6666)

    if (scene.anims.exists(`male_${this.variant}_idle`)) {
      this.sprite.play(`male_${this.variant}_idle`)
    }

    const initial = data.name.charAt(0).toUpperCase()
    this.label = scene.add
      .text(0, -32, initial, {
        fontSize: '9px',
        color: '#fca5a5',
        fontStyle: 'bold',
        stroke: '#000',
        strokeThickness: 2,
      })
      .setOrigin(0.5)

    this.hpBarBg = scene.add.rectangle(0, 12, 20, 2, 0x333333)
    this.hpBar = scene.add.rectangle(0, 12, 20, 2, 0xef4444)

    this.container = scene.add.container(isoX, isoY, [
      this.sprite,
      this.label,
      this.hpBarBg,
      this.hpBar,
    ])
    this.container.setDepth(10)
    this.updateHpBar()
  }

  static gridToIso(gx: number, gy: number) {
    return {
      x: (gx - gy) * (EnemyToken.TILE_W / 2),
      y: (gx + gy) * (EnemyToken.TILE_H / 2),
    }
  }

  private faceDirection(fromX: number, fromY: number, toX: number, toY: number) {
    const dx = toX - fromX
    const dy = toY - fromY
    this.sprite.setFlipX(dx - dy < 0)
  }

  moveTo(gridX: number, gridY: number) {
    const oldX = this.data.gridX
    const oldY = this.data.gridY
    this.data.gridX = gridX
    this.data.gridY = gridY
    const { x: isoX, y: isoY } = EnemyToken.gridToIso(gridX, gridY)

    this.faceDirection(oldX, oldY, gridX, gridY)
    this.playRun()

    this.scene.tweens.add({
      targets: this.container,
      x: isoX,
      y: isoY,
      duration: 300,
      ease: 'Power2',
      onComplete: () => {
        if (!this.isMoving) this.playIdle()
      },
    })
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
      const { x: isoX, y: isoY } = EnemyToken.gridToIso(target.x, target.y)

      this.scene.tweens.add({
        targets: this.container,
        x: isoX,
        y: isoY,
        duration: 200,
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

  updateHp(current: number, max: number) {
    this.data.hpCurrent = current
    this.data.hpMax = max
    this.updateHpBar()
  }

  private updateHpBar() {
    const pct = Math.max(0, this.data.hpCurrent / this.data.hpMax)
    this.hpBar.setScale(pct, 1)
    this.hpBar.setX(-10 * (1 - pct))
  }

  playDeathAnimation() {
    this.scene.tweens.add({
      targets: this.container,
      alpha: 0,
      scaleX: 0.3,
      scaleY: 0.3,
      duration: 500,
      onComplete: () => this.container.destroy(),
    })
  }

  playSpawnAnimation() {
    this.container.setAlpha(0)
    this.container.setScale(0.3)
    this.scene.tweens.add({
      targets: this.container,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 400,
      ease: 'Back.easeOut',
    })
  }

  destroy() {
    this.container.destroy()
  }
}
