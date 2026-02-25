import Phaser from 'phaser'

import { EventAnimator } from 'src/game/animation/eventAnimator'
import { CombatAnimation } from 'src/game/phaser/CombatAnimation'
import { EnemyToken, type EnemyTokenData } from 'src/game/phaser/EnemyToken'
import { FogOfWar } from 'src/game/phaser/FogOfWar'
import { GridHighlight, type HighlightType } from 'src/game/phaser/GridHighlight'
import { IsometricMapLayer, type IsometricTile } from 'src/game/phaser/IsometricMapLayer'
import { LightingLayer } from 'src/game/phaser/LightingLayer'
import { PlayerToken, type PlayerTokenData } from 'src/game/phaser/PlayerToken'
import {
  preloadCharacterSprites,
  createCharacterAnimations,
} from 'src/game/phaser/SpriteLoader'

export interface DungeonData {
  width: number
  height: number
  gridJson: string
  entities: {
    entityId: string
    type: string
    x: number
    y: number
    z: number
    data: string
  }[]
}

export class GameScene extends Phaser.Scene {
  private animator?: EventAnimator
  private combat?: CombatAnimation
  private gridHighlight?: GridHighlight
  private fogOfWar?: FogOfWar
  private mapLayer?: IsometricMapLayer
  private lighting?: LightingLayer
  private playerTokens: Map<string, PlayerToken> = new Map()
  private enemyTokens: Map<string, EnemyToken> = new Map()
  private entitySprites: Phaser.GameObjects.GameObject[] = []
  gridWidth = 8
  gridHeight = 8
  private dungeonLoaded = false

  private pendingDungeon: DungeonData | null = null

  constructor() {
    super('GameScene')
  }

  init(data?: { dungeon?: DungeonData }) {
    if (data?.dungeon) {
      this.pendingDungeon = data.dungeon
    }
  }

  preload() {
    preloadCharacterSprites(this)
  }

  create() {
    this.cameras.main.setBackgroundColor('#16131d')

    createCharacterAnimations(this)

    this.mapLayer = new IsometricMapLayer(this)
    this.lighting = new LightingLayer(this)
    this.animator = new EventAnimator(this)
    this.combat = new CombatAnimation(this)
    this.gridHighlight = new GridHighlight(this)
    this.fogOfWar = new FogOfWar(this)

    if (this.pendingDungeon) {
      this.loadDungeon(this.pendingDungeon)
      this.pendingDungeon = null
    } else {
      this.drawDefaultGrid()
    }
  }

  private drawDefaultGrid() {
    const tiles: IsometricTile[] = []
    for (let x = 0; x < this.gridWidth; x++) {
      for (let y = 0; y < this.gridHeight; y++) {
        tiles.push({ x, y, tileIndex: 0 })
      }
    }
    this.mapLayer!.draw(tiles)
    this.lighting!.applyAmbientDarkFantasy()
    this.lighting!.addPointLight(0, 0, 120)
    this.cameras.main.centerOn(0, this.gridHeight * 16)
  }

  loadDungeon(dungeon: DungeonData) {
    this.clearAll()
    this.mapLayer!.clear()

    this.gridWidth = dungeon.width
    this.gridHeight = dungeon.height
    this.dungeonLoaded = true

    let gridCells: number[][] = []
    try {
      gridCells = JSON.parse(dungeon.gridJson)
    } catch {
      gridCells = []
    }

    const tiles: IsometricTile[] = []
    for (let y = 0; y < this.gridHeight; y++) {
      for (let x = 0; x < this.gridWidth; x++) {
        const tileIndex = gridCells[y]?.[x] ?? 0
        tiles.push({ x, y, tileIndex })
      }
    }

    this.mapLayer!.draw(tiles)

    this.placeEntities(dungeon.entities)

    this.lighting!.applyAmbientDarkFantasy()

    const centerX = (this.gridWidth / 2)
    const centerY = (this.gridHeight / 2)
    const isoCenterX = (centerX - centerY) * 32
    const isoCenterY = (centerX + centerY) * 16
    this.cameras.main.centerOn(isoCenterX, isoCenterY)
  }

  private placeEntities(
    entities: DungeonData['entities']
  ) {
    this.entitySprites.forEach((s) => s.destroy())
    this.entitySprites = []

    const TILE_W = 64
    const TILE_H = 32

    for (const entity of entities) {
      const isoX = (entity.x - entity.y) * (TILE_W / 2)
      const isoY = (entity.x + entity.y) * (TILE_H / 2)

      let entityData: Record<string, unknown> = {}
      try {
        entityData = JSON.parse(entity.data)
      } catch { /* empty */ }

      switch (entity.type) {
        case 'spawn': {
          const marker = this.add
            .circle(isoX, isoY, 8, 0x22c55e, 0.4)
            .setDepth(3)
            .setStrokeStyle(1, 0x22c55e, 0.6)
          this.entitySprites.push(marker)
          break
        }
        case 'trap': {
          const trap = this.add
            .rectangle(isoX, isoY, 12, 12, 0xef4444, 0.3)
            .setDepth(3)
            .setStrokeStyle(1, 0xef4444, 0.5)
            .setRotation(Math.PI / 4)
          this.entitySprites.push(trap)
          break
        }
        case 'chest':
        case 'loot': {
          const chest = this.add
            .rectangle(isoX, isoY, 10, 8, 0xfbbf24, 0.5)
            .setDepth(3)
            .setStrokeStyle(1, 0xd97706, 0.7)
          this.entitySprites.push(chest)
          break
        }
        case 'door': {
          const door = this.add
            .rectangle(isoX, isoY, TILE_W * 0.4, TILE_H * 0.3, 0x8b5e3c, 0.7)
            .setDepth(3)
            .setStrokeStyle(1, 0x6b3e1c, 0.8)
          this.entitySprites.push(door)
          break
        }
        case 'light': {
          const color = Number(entityData.color) || 0xffc673
          const radius = Number(entityData.radius) || 90
          this.lighting!.addPointLight(isoX, isoY, radius, color)
          break
        }
        case 'npc': {
          const label = String(entityData.name || 'NPC')
          const npc = this.add
            .circle(isoX, isoY, 10, 0x6366f1, 0.7)
            .setDepth(8)
            .setStrokeStyle(1, 0x4f46e5, 0.8)
          const npcLabel = this.add
            .text(isoX, isoY - 16, label.charAt(0), {
              fontSize: '9px',
              color: '#c7d2fe',
            })
            .setOrigin(0.5)
            .setDepth(9)
          this.entitySprites.push(npc, npcLabel)
          break
        }
        default: {
          const generic = this.add
            .circle(isoX, isoY, 5, 0x94a3b8, 0.3)
            .setDepth(3)
          this.entitySprites.push(generic)
          break
        }
      }
    }
  }

  isDungeonLoaded() {
    return this.dungeonLoaded
  }

  onAuthoritativeEvent(event: {
    type: string
    payload: Record<string, unknown>
  }) {
    this.animator?.animate(event)
  }

  addPlayerToken(data: PlayerTokenData) {
    if (this.playerTokens.has(data.id)) {
      this.playerTokens.get(data.id)!.destroy()
    }
    const token = new PlayerToken(this, data)
    this.playerTokens.set(data.id, token)
    return token
  }

  movePlayerToken(id: string, gridX: number, gridY: number, animate = true) {
    const token = this.playerTokens.get(id)
    if (token) {
      token.moveTo(gridX, gridY, animate)
    }
  }

  movePlayerTokenAlongPath(
    id: string,
    path: { x: number; y: number }[],
    onComplete?: () => void
  ) {
    const token = this.playerTokens.get(id)
    if (token) {
      token.moveAlongPath(path, onComplete)
    } else {
      onComplete?.()
    }
  }

  playPlayerAttack(
    actorId: string,
    targetGX: number,
    targetGY: number,
    onComplete?: () => void
  ) {
    const token = this.playerTokens.get(actorId)
    if (token) {
      token.playAttack(targetGX, targetGY, onComplete)
    } else {
      onComplete?.()
    }
  }

  playEnemyAttack(
    enemyId: string,
    targetGX: number,
    targetGY: number,
    onComplete?: () => void
  ) {
    const token = this.enemyTokens.get(enemyId)
    if (token) {
      token.playAttack(targetGX, targetGY, onComplete)
    } else {
      onComplete?.()
    }
  }

  updatePlayerHp(id: string, current: number, max: number) {
    const token = this.playerTokens.get(id)
    if (token) {
      token.updateHp(current, max)
    }
  }

  setActivePlayer(id: string) {
    this.playerTokens.forEach((token) => {
      token.setActive(token.id === id)
    })
  }

  addEnemyToken(data: EnemyTokenData) {
    if (this.enemyTokens.has(data.id)) {
      this.enemyTokens.get(data.id)!.destroy()
    }
    const token = new EnemyToken(this, data)
    token.playSpawnAnimation()
    this.enemyTokens.set(data.id, token)
    return token
  }

  removeEnemyToken(id: string) {
    const token = this.enemyTokens.get(id)
    if (token) {
      token.playDeathAnimation()
      this.enemyTokens.delete(id)
    }
  }

  getEnemyToken(id: string) {
    return this.enemyTokens.get(id)
  }

  getPlayerToken(id: string) {
    return this.playerTokens.get(id)
  }

  showHighlight(
    cells: { x: number; y: number }[],
    type: HighlightType,
    onClick?: (x: number, y: number) => void
  ) {
    this.gridHighlight?.showCells(cells, type, !!onClick, onClick)
  }

  showMovementRange(
    centerX: number,
    centerY: number,
    rangeCells: number,
    obstacles: Set<string>,
    onClick?: (x: number, y: number) => void
  ) {
    this.gridHighlight?.showMovementRange(
      centerX,
      centerY,
      rangeCells,
      this.gridWidth,
      this.gridHeight,
      obstacles,
      onClick
    )
  }

  showAttackRange(
    centerX: number,
    centerY: number,
    rangeCells: number,
    onClick?: (x: number, y: number) => void
  ) {
    this.gridHighlight?.showAttackRange(
      centerX,
      centerY,
      rangeCells,
      this.gridWidth,
      this.gridHeight,
      onClick
    )
  }

  clearHighlights() {
    this.gridHighlight?.clear()
  }

  playCombatAttack(
    targetX: number,
    targetY: number,
    hit: boolean,
    critical = false
  ) {
    this.combat?.playAttack(targetX, targetY, hit, critical)
  }

  playDamageNumber(
    targetX: number,
    targetY: number,
    damage: number,
    critical = false
  ) {
    this.combat?.playDamageNumber(targetX, targetY, damage, critical)
  }

  playHealEffect(targetX: number, targetY: number, amount: number) {
    this.combat?.playHeal(targetX, targetY, amount)
  }

  playSpellEffect(
    targetX: number,
    targetY: number,
    color?: number,
    radius?: number
  ) {
    this.combat?.playSpell(targetX, targetY, color, radius)
  }

  initFog() {
    this.fogOfWar?.initFog(this.gridWidth, this.gridHeight)
  }

  revealArea(centerX: number, centerY: number, radius: number) {
    this.fogOfWar?.revealAroundPoint(centerX, centerY, radius, this.gridWidth)
  }

  revealAll() {
    this.fogOfWar?.revealAll()
  }

  clearAll() {
    this.playerTokens.forEach((t) => t.destroy())
    this.playerTokens.clear()
    this.enemyTokens.forEach((t) => t.destroy())
    this.enemyTokens.clear()
    this.gridHighlight?.clear()
    this.fogOfWar?.clear()
    this.entitySprites.forEach((s) => s.destroy())
    this.entitySprites = []
  }
}
