# Package Locker Management

A package locker system where delivery agents store packages and customers retrieve them. Monorepo with a Node.js + TypeScript REST API and a React + Vite web UI.

## Challenge coverage

| Level | Feature | Where |
|---|---|---|
| 1 | Locker creation + listing, smallest-fit allocation, pickup codes, no-fit rejection | `backend/src/domain/lockerService.ts`, `packageService.ts` |
| 2 | Customer retrieval, locker release, invalid-scenario handling | `backend/src/domain/packageService.ts` |
| 3 | Storage charges: tiered fees based on 24h storage days | `backend/src/domain/feeCalculator.ts` |
| 4 | Concurrency: atomic in-process assignment, no double-allocation | `backend/src/domain/packageService.ts` |

## Architecture

```
shared/    — domain types shared between backend and frontend
backend/   — Express API, domain services, in-memory store, vitest suite
frontend/  — React + Vite UI (agent store, customer retrieve, locker board)
```

Layering: HTTP routes → domain services → in-memory store. Domain services are decoupled from the HTTP layer and depend only on an injectable store, clock, and code generator, so a persistent store or a CLI interface can be added without touching domain logic.

## Design decisions

- **Smallest-fit allocation**: sizes ranked `SMALL < MEDIUM < LARGE`; search only available lockers with rank >= package rank, pick lowest rank, then lowest id for determinism.
- **Concurrency safety**: allocation and reservation happen synchronously in one event-loop tick with no `await` between check and reserve, so two requests can never receive the same locker.
- **Pickup codes**: cryptographically random 6-char codes from a charset excluding ambiguous characters (`0/O/1/I`); uniqueness enforced with collision retry.
- **Storage charges**: day = 24h block, partial day billed as one day. Tiers: first 5 days at X/day, next 5 days at 2X/day, beyond at 3X/day (X configurable in `backend/src/config.ts`).
- **Testability**: clock (`now()`) and pickup-code generator are injected, enabling deterministic fee and collision tests.
- **Extensibility**: `MemoryStore` encapsulates all state behind methods; swap for SQLite/Postgres without touching services.

## API

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/health` | — | `{ status: "ok" }` |
| GET | `/lockers` | — | array of lockers with availability |
| POST | `/lockers` | `{ size }` | created locker |
| POST | `/packages/store` | `{ size }` | `{ lockerId, pickupCode }` or `409` |
| POST | `/packages/retrieve` | `{ lockerId, pickupCode }` | `{ packageId, size, storedAt, storageCharge }` or `400`/`404` |

Locker sizes: `SMALL`, `MEDIUM`, `LARGE`. The server seeds 9 lockers (4 small, 3 medium, 2 large) on boot.

## Getting started

```bash
npm install
npm run dev:backend   # http://localhost:3001
npm run dev:frontend  # http://localhost:5173 (proxies /api to backend)
```

## Verification

```bash
npm test            # backend (vitest, 45 tests) + frontend (vitest, 6 tests)
npm run typecheck   # shared + backend + frontend
npm run build       # production builds
npm start -w backend
```

## Docker

```bash
docker build -t package-locker .
docker run -p 3001:3001 package-locker
```

## Future extensions

- Persistent storage (SQLite/Postgres) behind the store interface.
- Real notification provider (SMS/email) in place of the returned pickup code.
- Locker station grouping, package size validation, overstay alerts.
