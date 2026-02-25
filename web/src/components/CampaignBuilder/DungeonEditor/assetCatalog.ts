import type { AssetDef } from '../types'

const ISO_BASE = '/images/dungeon-builder/Isometric'
const CHAR_BASE = '/images/dungeon-builder/Characters/Male'

function isoAsset(
  key: string,
  label: string,
  category: string,
  isFloor = false
): AssetDef {
  return {
    key,
    label,
    category,
    imagePath: `${ISO_BASE}/${key}_S.png`,
    thumbnailPath: `${ISO_BASE}/${key}_S.png`,
    isFloor,
    isEntity: !isFloor,
  }
}

function charAsset(key: string, label: string, variant: number): AssetDef {
  return {
    key,
    label,
    category: 'Enemies',
    imagePath: `${CHAR_BASE}/Male_${variant}_Idle0.png`,
    thumbnailPath: `${CHAR_BASE}/Male_${variant}_Idle0.png`,
    isFloor: false,
    isEntity: true,
  }
}

export const ASSET_CATEGORIES = [
  'Floors',
  'Walls',
  'Doors & Gates',
  'Stairs',
  'Furniture',
  'Containers',
  'Structural',
  'Enemies',
  'Special',
] as const

export type AssetCategory = (typeof ASSET_CATEGORIES)[number]

export const ASSET_CATALOG: AssetDef[] = [
  // --- Floors ---
  isoAsset('stone', 'Stone', 'Floors', true),
  isoAsset('stoneTile', 'Stone Tile', 'Floors', true),
  isoAsset('stoneUneven', 'Stone Uneven', 'Floors', true),
  isoAsset('stoneMissingTiles', 'Stone Missing', 'Floors', true),
  isoAsset('stoneCorner', 'Stone Corner', 'Floors', true),
  isoAsset('stoneInset', 'Stone Inset', 'Floors', true),
  isoAsset('stoneLeft', 'Stone Left', 'Floors', true),
  isoAsset('stoneRight', 'Stone Right', 'Floors', true),
  isoAsset('stoneSide', 'Stone Side', 'Floors', true),
  isoAsset('stoneSideUneven', 'Stone Side Uneven', 'Floors', true),
  isoAsset('stoneStep', 'Stone Step', 'Floors', true),
  isoAsset('stoneSteps', 'Stone Steps', 'Floors', true),
  isoAsset('dirt', 'Dirt', 'Floors', true),
  isoAsset('dirtTiles', 'Dirt Tiles', 'Floors', true),
  isoAsset('planks', 'Planks', 'Floors', true),
  isoAsset('planksBroken', 'Planks Broken', 'Floors', true),
  isoAsset('planksHole', 'Planks Hole', 'Floors', true),

  // --- Walls ---
  isoAsset('stoneWall', 'Stone Wall', 'Walls'),
  isoAsset('stoneWallAged', 'Wall Aged', 'Walls'),
  isoAsset('stoneWallAgedLeft', 'Wall Aged Left', 'Walls'),
  isoAsset('stoneWallAgedRight', 'Wall Aged Right', 'Walls'),
  isoAsset('stoneWallBroken', 'Wall Broken', 'Walls'),
  isoAsset('stoneWallBrokenLeft', 'Wall Broken Left', 'Walls'),
  isoAsset('stoneWallBrokenRight', 'Wall Broken Right', 'Walls'),
  isoAsset('stoneWallCorner', 'Wall Corner', 'Walls'),
  isoAsset('stoneWallHalf', 'Wall Half', 'Walls'),
  isoAsset('stoneWallHole', 'Wall Hole', 'Walls'),
  isoAsset('stoneWallTop', 'Wall Top', 'Walls'),
  isoAsset('stoneWallColumn', 'Wall Column', 'Walls'),
  isoAsset('stoneWallColumnIn', 'Wall Column In', 'Walls'),
  isoAsset('stoneWallRound', 'Wall Round', 'Walls'),
  isoAsset('stoneWallRoundBroken', 'Wall Round Broken', 'Walls'),
  isoAsset('stoneWallRoundWindow', 'Wall Round Window', 'Walls'),
  isoAsset('stoneWallStructure', 'Wall Structure', 'Walls'),
  isoAsset('stoneWallWindow', 'Wall Window', 'Walls'),
  isoAsset('stoneWallWindowBars', 'Wall Window Bars', 'Walls'),

  // --- Doors & Gates ---
  isoAsset('stoneWallDoor', 'Door', 'Doors & Gates'),
  isoAsset('stoneWallDoorClosed', 'Door Closed', 'Doors & Gates'),
  isoAsset('stoneWallDoorOpen', 'Door Open', 'Doors & Gates'),
  isoAsset('stoneWallDoorBars', 'Door Bars', 'Doors & Gates'),
  isoAsset('stoneWallGate', 'Gate', 'Doors & Gates'),
  isoAsset('stoneWallGateClosed', 'Gate Closed', 'Doors & Gates'),
  isoAsset('stoneWallGateOpen', 'Gate Open', 'Doors & Gates'),
  isoAsset('stoneWallGateBars', 'Gate Bars', 'Doors & Gates'),
  isoAsset('stoneWallArchway', 'Archway', 'Doors & Gates'),

  // --- Stairs ---
  isoAsset('stairs', 'Stairs', 'Stairs'),
  isoAsset('stairsAged', 'Stairs Aged', 'Stairs'),
  isoAsset('stairsCorner', 'Stairs Corner', 'Stairs'),
  isoAsset('stairsSpiral', 'Stairs Spiral', 'Stairs'),

  // --- Furniture ---
  isoAsset('chair', 'Chair', 'Furniture'),
  isoAsset('tableRound', 'Round Table', 'Furniture'),
  isoAsset('tableRoundChairs', 'Round Table + Chairs', 'Furniture'),
  isoAsset('tableRoundItemsChairs', 'Round Table Set', 'Furniture'),
  isoAsset('tableShort', 'Short Table', 'Furniture'),
  isoAsset('tableShortChairs', 'Short Table + Chairs', 'Furniture'),
  isoAsset('tableChairsBroken', 'Broken Table', 'Furniture'),

  // --- Containers ---
  isoAsset('barrel', 'Barrel', 'Containers'),
  isoAsset('barrels', 'Barrels', 'Containers'),
  isoAsset('barrelsStacked', 'Barrels Stacked', 'Containers'),
  isoAsset('chestClosed', 'Chest Closed', 'Containers'),
  isoAsset('chestOpen', 'Chest Open', 'Containers'),
  isoAsset('woodenCrate', 'Wooden Crate', 'Containers'),
  isoAsset('woodenCrates', 'Wooden Crates', 'Containers'),
  isoAsset('woodenPile', 'Wood Pile', 'Containers'),

  // --- Structural ---
  isoAsset('stoneColumn', 'Stone Column', 'Structural'),
  isoAsset('stoneColumnWood', 'Column Wood', 'Structural'),
  isoAsset('bridge', 'Bridge', 'Structural'),
  isoAsset('bridgeBroken', 'Bridge Broken', 'Structural'),
  isoAsset('woodenSupports', 'Wood Supports', 'Structural'),
  isoAsset('woodenSupportBeams', 'Support Beams', 'Structural'),
  isoAsset('woodenSupportsBeam', 'Supports Beam', 'Structural'),
  isoAsset('woodenSupportsBlock', 'Supports Block', 'Structural'),

  // --- Enemies (character sprites) ---
  charAsset('enemy_0', 'Warrior', 0),
  charAsset('enemy_1', 'Bandit', 1),
  charAsset('enemy_2', 'Guard', 2),
  charAsset('enemy_3', 'Knight', 3),
  charAsset('enemy_4', 'Rogue', 4),
  charAsset('enemy_5', 'Sorcerer', 5),
  charAsset('enemy_6', 'Brute', 6),
  charAsset('enemy_7', 'Assassin', 7),
]

export const SPECIAL_ASSETS: AssetDef[] = [
  {
    key: 'playerStart',
    label: 'Player Start',
    category: 'Special',
    imagePath: '',
    thumbnailPath: '',
    isFloor: false,
    isEntity: true,
  },
  {
    key: 'lightSource',
    label: 'Light Source',
    category: 'Special',
    imagePath: '',
    thumbnailPath: '',
    isFloor: false,
    isEntity: true,
  },
  {
    key: 'winZone',
    label: 'Win Zone',
    category: 'Special',
    imagePath: '',
    thumbnailPath: '',
    isFloor: false,
    isEntity: true,
  },
]

export function getAssetsByCategory(category: string): AssetDef[] {
  if (category === 'Special') return SPECIAL_ASSETS
  return ASSET_CATALOG.filter((a) => a.category === category)
}

export function getAssetByKey(key: string): AssetDef | undefined {
  return (
    ASSET_CATALOG.find((a) => a.key === key) ??
    SPECIAL_ASSETS.find((a) => a.key === key)
  )
}

export function getOrientedImagePath(key: string, orientation: string): string {
  if (key.startsWith('enemy_')) {
    const variant = key.split('_')[1]
    return `${CHAR_BASE}/Male_${variant}_Idle0.png`
  }
  return `${ISO_BASE}/${key}_${orientation}.png`
}
