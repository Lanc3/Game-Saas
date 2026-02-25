export interface EnemyTemplateSeed {
  templateKey: string
  name: string
  statBlockRef: string
  challengeRating: string
  role: string
  size?: string
  creatureType?: string
  alignment?: string
  aiProfile: string
  defaultSpawn: {
    count: number
    formation: string
    patrolRadius: number
    visionRange: number
  }
  editorMeta: {
    category: string
    icon: string
    tags: string[]
    recommendedBiome: string
    sourceGuide: string
  }
}

export const enemyTemplateSeeds: EnemyTemplateSeed[] = [
  {
    templateKey: 'goblin',
    name: 'Goblin',
    statBlockRef: 'goblin_srd_1',
    challengeRating: '1/4',
    role: 'skirmisher',
    size: 'Small',
    creatureType: 'Humanoid',
    alignment: 'Neutral Evil',
    aiProfile: 'skirmisher',
    defaultSpawn: { count: 3, formation: 'spread', patrolRadius: 5, visionRange: 8 },
    editorMeta: {
      category: 'low-cr',
      icon: 'goblin.png',
      tags: ['ambush', 'caves'],
      recommendedBiome: 'dungeon',
      sourceGuide: 'SRD-OGL_V5.1 monster stat blocks',
    },
  },
  {
    templateKey: 'skeleton',
    name: 'Skeleton',
    statBlockRef: 'skeleton_srd_1',
    challengeRating: '1/4',
    role: 'ranged',
    size: 'Medium',
    creatureType: 'Undead',
    alignment: 'Lawful Evil',
    aiProfile: 'ranged',
    defaultSpawn: { count: 2, formation: 'line', patrolRadius: 2, visionRange: 10 },
    editorMeta: {
      category: 'low-cr',
      icon: 'skeleton.png',
      tags: ['undead', 'crypt'],
      recommendedBiome: 'crypt',
      sourceGuide: 'DnD_BasicRules_2018 Chapter 12',
    },
  },
  {
    templateKey: 'orc',
    name: 'Orc',
    statBlockRef: 'orc_srd_1',
    challengeRating: '1/2',
    role: 'aggressive',
    size: 'Medium',
    creatureType: 'Humanoid',
    alignment: 'Chaotic Evil',
    aiProfile: 'aggressive',
    defaultSpawn: { count: 2, formation: 'cluster', patrolRadius: 4, visionRange: 8 },
    editorMeta: {
      category: 'mid-cr',
      icon: 'orc.png',
      tags: ['brute', 'warband'],
      recommendedBiome: 'ruins',
      sourceGuide: 'SRD-OGL_V5.1 monster stat blocks',
    },
  },
]
