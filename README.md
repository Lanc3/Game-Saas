# Redwood Realtime DnD Game Orchestration

Production-oriented RedwoodJS platform for admin-driven DnD campaign orchestration with:

- admin dashboard + campaign builder (travel graph + dungeon editor + preview),
- mobile player lobby and character creation,
- server-authoritative combat/action events,
- signed event log + replay path,
- Phaser isometric renderer with dark-fantasy lighting.

## Stack

- RedwoodJS 8.x
- Yarn 4
- Prisma + SQLite (local rapid testing)
- Socket.io contracts (server-authoritative action flow)
- Phaser client scene integration

## Local Setup

```bash
corepack enable
yarn install
yarn rw prisma migrate dev
yarn rw prisma db seed
yarn rw dev
```

Web: `http://localhost:8910`  
API: `http://localhost:8911`

## Demo Walkthrough

1. Sign up/login (dbAuth).
2. Open `/admin`.
3. Create a campaign from descriptor text.
4. Open campaign builder `/admin/campaign-builder/1`.
5. Create lobby from dashboard, copy session code.
6. Open player flow `/play/<SESSION_CODE>` on mobile/browser.
7. Join lobby, create character, mark ready.
8. Start game from admin controls, then run map vote and actions.

## Important Files

- Campaign schema: `api/src/lib/schemas/campaign.schema.json`
- Campaign validation: `api/src/lib/validation/campaignValidator.ts`
- Character rules: `api/src/lib/rules/dnd5e/characterRules.ts`
- Combat resolver: `api/src/lib/rules/dnd5e/combatResolver.ts`
- Turn engine: `api/src/lib/gameSession/turnStateMachine.ts`
- Event signing/store: `api/src/lib/events/eventSigner.ts`, `api/src/lib/events/eventStore.ts`
- Realtime contract: `docs/realtime-contract.md`
- Security checklist: `docs/security-scaling-checklist.md`
- API spec: `docs/api-spec.md`

## Testing

```bash
yarn rw test api
```

Load baseline script:

```bash
k6 run tests/load/k6-lobby-combat.js
```

## Deploy

- Docker build uses `Dockerfile`.
- Helm chart skeleton in `deploy/helm/chart/Chart.yaml`.
- CI pipeline: `.github/workflows/ci.yml`.
