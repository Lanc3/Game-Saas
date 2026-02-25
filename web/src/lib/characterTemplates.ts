export type CharacterClass = 'Fighter' | 'Cleric' | 'Rogue' | 'Wizard'

export interface CharacterTemplate {
  class: CharacterClass
  race: string
  name: string
  imagePath: string
}

const CLASS_IMAGE_BASE = '/images/characters'

export const CHARACTER_TEMPLATES: CharacterTemplate[] = [
  {
    class: 'Fighter',
    race: 'Human',
    name: 'Valiant Warrior',
    imagePath: `${CLASS_IMAGE_BASE}/fighter.svg`,
  },
  {
    class: 'Cleric',
    race: 'Dwarf',
    name: 'Devout Healer',
    imagePath: `${CLASS_IMAGE_BASE}/cleric.svg`,
  },
  {
    class: 'Rogue',
    race: 'Halfling',
    name: 'Shadow Striker',
    imagePath: `${CLASS_IMAGE_BASE}/rogue.svg`,
  },
  {
    class: 'Wizard',
    race: 'Elf',
    name: 'Arcane Scholar',
    imagePath: `${CLASS_IMAGE_BASE}/wizard.svg`,
  },
]

export const RACE_OPTIONS = ['Human', 'Dwarf', 'Elf', 'Halfling'] as const

export const CLASS_OPTIONS: CharacterClass[] = [
  'Fighter',
  'Cleric',
  'Rogue',
  'Wizard',
]
