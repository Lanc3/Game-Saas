import { db } from 'api/src/lib/db'
import { enemyTemplateSeeds } from 'api/src/lib/rules/dnd5e/enemyTemplates'

const sampleCampaign = {
  campaignId: 'starter-campaign',
  title: 'The Broken Lantern',
  description: 'A tavern-led campaign with branching dungeon routes.',
  map: {
    type: 'isometric',
    tileset: 'starter_tileset_v1',
    width: 100,
    height: 100,
    objects: [{ id: 'door1', type: 'door', x: 10, y: 20, data: {} }],
  },
  locations: [
    { key: 'tavern', name: 'Lantern Tavern', x: 5, y: 5, dungeonKey: 'tavern_hub' },
    { key: 'cavern', name: 'Whisper Cavern', x: 20, y: 12, dungeonKey: 'cavern_01' },
    { key: 'crypt', name: 'Ashen Crypt', x: 30, y: 25, dungeonKey: 'crypt_01' },
  ],
  travelPaths: [
    { from: 'tavern', to: 'cavern', oneWay: false },
    { from: 'tavern', to: 'crypt', oneWay: false },
  ],
  dungeons: [
    {
      key: 'cavern_01',
      name: 'Whisper Cavern',
      width: 16,
      height: 16,
      grid: Array.from({ length: 16 }, () => Array.from({ length: 16 }, () => 0)),
      entities: [
        { id: 'goblin-spawn-1', type: 'enemy', x: 7, y: 8, data: { template: 'goblin' } },
      ],
    },
  ],
  encounters: [
    {
      id: 'enc1',
      trigger: { type: 'region', x: 12, y: 22, w: 3, h: 3 },
      monsters: [{ ref: 'goblin', count: 3, spawnAt: [12, 22] }],
      loot: [{ itemId: 'gold_pile', x: 13, y: 22 }],
    },
  ],
  creatures: {
    goblin: {
      name: 'Goblin',
      statBlockRef: 'goblin_srd_1',
      ai: 'aggressive',
      initiativeMod: 2,
    },
  },
}

export default async () => {
  const game = await db.gameLibrary.upsert({
    where: { key: 'dnd5e' },
    update: {},
    create: {
      key: 'dnd5e',
      title: 'Dungeons & Dragons 5e (SRD)',
      description: 'Server authoritative DnD 5e orchestration',
      schemaKey: 'dnd-campaign-v1',
      enabled: true,
    },
  })

  for (const template of enemyTemplateSeeds) {
    await db.enemyTemplate.upsert({
      where: { templateKey: template.templateKey },
      update: {
        name: template.name,
        challengeRating: template.challengeRating,
        role: template.role,
        aiProfile: template.aiProfile,
      },
      create: {
        templateKey: template.templateKey,
        name: template.name,
        statBlockRef: template.statBlockRef,
        challengeRating: template.challengeRating,
        role: template.role,
        size: template.size,
        creatureType: template.creatureType,
        alignment: template.alignment,
        aiProfile: template.aiProfile,
        defaultSpawn: JSON.stringify(template.defaultSpawn),
        editorMeta: JSON.stringify(template.editorMeta),
      },
    })
  }

  const campaign = await db.campaign.upsert({
    where: { campaignId: sampleCampaign.campaignId },
    update: {
      title: sampleCampaign.title,
      description: sampleCampaign.description,
      canonicalJson: JSON.stringify(sampleCampaign),
      publishingStatus: 'published',
      gameLibraryId: game.id,
    },
    create: {
      campaignId: sampleCampaign.campaignId,
      title: sampleCampaign.title,
      description: sampleCampaign.description,
      canonicalJson: JSON.stringify(sampleCampaign),
      publishingStatus: 'published',
      gameLibraryId: game.id,
    },
  })

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  if (adminEmail) {
    const promoted = await db.user.updateMany({
      where: { email: adminEmail },
      data: { roles: 'admin' },
    })
    console.info(
      promoted.count > 0
        ? `Promoted admin role for ${adminEmail}`
        : `No user found for ADMIN_EMAIL=${adminEmail}; sign up first, then rerun seed`
    )
  } else {
    const fallbackUser = await db.user.findFirst({
      orderBy: { id: 'asc' },
      select: { id: true, email: true },
    })
    if (fallbackUser) {
      await db.user.update({
        where: { id: fallbackUser.id },
        data: { roles: 'admin' },
      })
      console.info(
        `ADMIN_EMAIL not set; promoted first user (${fallbackUser.email}) to admin`
      )
    } else {
      console.info(
        'No users found to promote. Create an account first, then rerun seed.'
      )
    }
  }

  console.info(`Seed complete: game ${game.key}, campaign ${campaign.campaignId}`)
}
