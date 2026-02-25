import Phaser from 'phaser'

const CHAR_BASE = '/images/dungeon-builder/Characters/Male'
const VARIANT_COUNT = 8
const RUN_FRAME_COUNT = 10
const PICKUP_FRAME_COUNT = 10

export function preloadCharacterSprites(scene: Phaser.Scene) {
  for (let v = 0; v < VARIANT_COUNT; v++) {
    scene.load.image(`male_${v}_idle_0`, `${CHAR_BASE}/Male_${v}_Idle0.png`)

    for (let f = 0; f < RUN_FRAME_COUNT; f++) {
      scene.load.image(`male_${v}_run_${f}`, `${CHAR_BASE}/Male_${v}_Run${f}.png`)
    }

    for (let f = 0; f < PICKUP_FRAME_COUNT; f++) {
      scene.load.image(`male_${v}_attack_${f}`, `${CHAR_BASE}/Male_${v}_Pickup${f}.png`)
    }
  }
}

export function createCharacterAnimations(scene: Phaser.Scene) {
  for (let v = 0; v < VARIANT_COUNT; v++) {
    if (scene.anims.exists(`male_${v}_idle`)) continue

    scene.anims.create({
      key: `male_${v}_idle`,
      frames: [{ key: `male_${v}_idle_0` }],
      frameRate: 1,
      repeat: -1,
    })

    scene.anims.create({
      key: `male_${v}_run`,
      frames: Array.from({ length: RUN_FRAME_COUNT }, (_, f) => ({
        key: `male_${v}_run_${f}`,
      })),
      frameRate: 12,
      repeat: -1,
    })

    scene.anims.create({
      key: `male_${v}_attack`,
      frames: Array.from({ length: PICKUP_FRAME_COUNT }, (_, f) => ({
        key: `male_${v}_attack_${f}`,
      })),
      frameRate: 14,
      repeat: 0,
    })
  }
}

const CLASS_TO_VARIANT: Record<string, number> = {
  Fighter: 0,
  Warrior: 0,
  Bandit: 1,
  Guard: 2,
  Knight: 3,
  Cleric: 3,
  Rogue: 4,
  Sorcerer: 5,
  Wizard: 5,
  Brute: 6,
  Barbarian: 6,
  Assassin: 7,
  Ranger: 4,
  Paladin: 3,
  Bard: 5,
  Druid: 5,
  Monk: 7,
  Warlock: 6,
}

export function classToVariant(charClass: string): number {
  return CLASS_TO_VARIANT[charClass] ?? 0
}
