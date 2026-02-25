-- CreateTable
CREATE TABLE "User" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "email" TEXT NOT NULL,
    "hashedPassword" TEXT,
    "salt" TEXT,
    "resetToken" TEXT,
    "resetTokenExpiry" DATETIME,
    "roles" TEXT NOT NULL DEFAULT 'player',
    "displayName" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "GameLibrary" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "schemaKey" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Campaign" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "campaignId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "gameLibraryId" INTEGER NOT NULL,
    "canonicalJson" TEXT NOT NULL,
    "sourceDescriptor" TEXT,
    "publishingStatus" TEXT NOT NULL DEFAULT 'draft',
    "createdByUserId" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Campaign_gameLibraryId_fkey" FOREIGN KEY ("gameLibraryId") REFERENCES "GameLibrary" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CampaignLocation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "locationKey" TEXT NOT NULL,
    "campaignId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "x" INTEGER NOT NULL,
    "y" INTEGER NOT NULL,
    "dungeonLayoutId" INTEGER,
    "metadata" TEXT,
    CONSTRAINT "CampaignLocation_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CampaignLocation_dungeonLayoutId_fkey" FOREIGN KEY ("dungeonLayoutId") REFERENCES "DungeonLayout" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TravelPath" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "campaignId" INTEGER NOT NULL,
    "fromNodeId" INTEGER NOT NULL,
    "toNodeId" INTEGER NOT NULL,
    "oneWay" BOOLEAN NOT NULL DEFAULT false,
    "metadata" TEXT,
    CONSTRAINT "TravelPath_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TravelPath_fromNodeId_fkey" FOREIGN KEY ("fromNodeId") REFERENCES "CampaignLocation" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TravelPath_toNodeId_fkey" FOREIGN KEY ("toNodeId") REFERENCES "CampaignLocation" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DungeonLayout" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "campaignId" INTEGER NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "isIsometric" BOOLEAN NOT NULL DEFAULT true,
    "gridJson" TEXT NOT NULL,
    "previewJson" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DungeonLayout_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DungeonEntity" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dungeonLayoutId" INTEGER NOT NULL,
    "entityId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "x" INTEGER NOT NULL,
    "y" INTEGER NOT NULL,
    "z" INTEGER NOT NULL DEFAULT 0,
    "data" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DungeonEntity_dungeonLayoutId_fkey" FOREIGN KEY ("dungeonLayoutId") REFERENCES "DungeonLayout" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "EnemyTemplate" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "templateKey" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "statBlockRef" TEXT NOT NULL,
    "challengeRating" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "size" TEXT,
    "creatureType" TEXT,
    "alignment" TEXT,
    "aiProfile" TEXT NOT NULL,
    "defaultSpawn" TEXT NOT NULL,
    "editorMeta" TEXT,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Lobby" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "sessionCode" TEXT NOT NULL,
    "qrUrl" TEXT,
    "campaignId" INTEGER NOT NULL,
    "createdByUserId" INTEGER,
    "state" TEXT NOT NULL DEFAULT 'LOBBY',
    "currentPhase" TEXT NOT NULL DEFAULT 'LOBBY',
    "minPlayers" INTEGER NOT NULL DEFAULT 2,
    "maxPlayers" INTEGER NOT NULL DEFAULT 6,
    "startedAt" DATETIME,
    "endedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Lobby_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LobbyPlayer" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "lobbyId" INTEGER NOT NULL,
    "userId" INTEGER,
    "playerName" TEXT NOT NULL,
    "ready" BOOLEAN NOT NULL DEFAULT false,
    "characterId" INTEGER,
    "joinedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "LobbyPlayer_lobbyId_fkey" FOREIGN KEY ("lobbyId") REFERENCES "Lobby" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "LobbyPlayer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "LobbyPlayer_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Character" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "playerId" INTEGER,
    "name" TEXT NOT NULL,
    "race" TEXT NOT NULL,
    "subrace" TEXT,
    "class" TEXT NOT NULL,
    "level" INTEGER NOT NULL DEFAULT 1,
    "abilityScores" TEXT NOT NULL,
    "hpMax" INTEGER NOT NULL,
    "hpCurrent" INTEGER NOT NULL,
    "ac" INTEGER NOT NULL,
    "proficiencies" TEXT NOT NULL,
    "savingThrows" TEXT NOT NULL,
    "spells" TEXT,
    "equipment" TEXT NOT NULL,
    "features" TEXT NOT NULL,
    "derivedStats" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Character_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GameSession" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "sessionId" TEXT NOT NULL,
    "lobbyId" INTEGER NOT NULL,
    "campaignId" INTEGER NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'LOBBY',
    "roundNumber" INTEGER NOT NULL DEFAULT 0,
    "activeActorId" TEXT,
    "phaseData" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "endedAt" DATETIME,
    CONSTRAINT "GameSession_lobbyId_fkey" FOREIGN KEY ("lobbyId") REFERENCES "Lobby" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GameSession_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MapVote" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "gameSessionId" INTEGER NOT NULL,
    "roundNumber" INTEGER NOT NULL,
    "voterId" TEXT NOT NULL,
    "locationKey" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MapVote_gameSessionId_fkey" FOREIGN KEY ("gameSessionId") REFERENCES "GameSession" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GameEvent" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sessionId" TEXT NOT NULL,
    "seq" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "actorId" TEXT,
    "payload" TEXT NOT NULL,
    "rolls" TEXT,
    "signature" TEXT NOT NULL,
    "broadcasted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "gameSessionId" INTEGER NOT NULL,
    CONSTRAINT "GameEvent_gameSessionId_fkey" FOREIGN KEY ("gameSessionId") REFERENCES "GameSession" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "GameLibrary_key_key" ON "GameLibrary"("key");

-- CreateIndex
CREATE UNIQUE INDEX "Campaign_campaignId_key" ON "Campaign"("campaignId");

-- CreateIndex
CREATE UNIQUE INDEX "CampaignLocation_campaignId_locationKey_key" ON "CampaignLocation"("campaignId", "locationKey");

-- CreateIndex
CREATE UNIQUE INDEX "TravelPath_campaignId_fromNodeId_toNodeId_key" ON "TravelPath"("campaignId", "fromNodeId", "toNodeId");

-- CreateIndex
CREATE UNIQUE INDEX "DungeonLayout_campaignId_key_key" ON "DungeonLayout"("campaignId", "key");

-- CreateIndex
CREATE UNIQUE INDEX "DungeonEntity_dungeonLayoutId_entityId_key" ON "DungeonEntity"("dungeonLayoutId", "entityId");

-- CreateIndex
CREATE UNIQUE INDEX "EnemyTemplate_templateKey_key" ON "EnemyTemplate"("templateKey");

-- CreateIndex
CREATE UNIQUE INDEX "Lobby_sessionCode_key" ON "Lobby"("sessionCode");

-- CreateIndex
CREATE UNIQUE INDEX "LobbyPlayer_lobbyId_playerName_key" ON "LobbyPlayer"("lobbyId", "playerName");

-- CreateIndex
CREATE UNIQUE INDEX "GameSession_sessionId_key" ON "GameSession"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "MapVote_gameSessionId_roundNumber_voterId_key" ON "MapVote"("gameSessionId", "roundNumber", "voterId");

-- CreateIndex
CREATE UNIQUE INDEX "GameEvent_sessionId_seq_key" ON "GameEvent"("sessionId", "seq");
