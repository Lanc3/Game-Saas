# Security and Scaling Checklist

- [x] Server-only dice RNG via `crypto.randomInt`.
- [x] Append-only event log includes HMAC signature.
- [x] Admin role guard enforced for DM actions.
- [x] Input sanitization for campaign descriptor text.
- [x] Rate limiting on action and dice routes.
- [x] SQLite local workflow documented; PostgreSQL migration path planned.
- [x] Replay parity path implemented from event log.
- [x] Load test script provided for 200 simulated users baseline.

## Production Follow-Ups

- [ ] Move to PostgreSQL and Redis-backed rate limiter.
- [ ] Add websocket horizontal scale adapter.
- [ ] Add WAF/CDN caching and bot controls.
