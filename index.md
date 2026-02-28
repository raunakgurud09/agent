# Production-minded API Usage Tracker (Hono + TypeScript + Postgres + Redis)

Goal: build a clean, extensible usage tracker while learning both Postgres and Redis.

## Constraints

- Keep it clean and modular.
- Separate HTTP layer from business logic layer.
- No UI.
- Keep it minimal but production-structured.

## Core Features

1. API Key Management

- Create API key
- Assign a plan (Free, Pro, Enterprise)

1. Plan System

- plan fields: `id`, `name`, `monthlyQuota`
- stored in Postgres (seeded on startup)

1. Usage Tracking

- Track usage per API key
- Enforce monthly quota
- Return `429` if quota exceeded
- Monthly reset handled with month-partitioned keys in Redis + date window logic

1. Stats Endpoint

- Return `usage`, `quota`, `remaining`, `resetAt`, `planName`

## Architecture

- `routes/*` => HTTP-only logic (parse input, call service, map errors to status codes)
- `services/usage-guard.ts` => business rules (quota checks, monthly window, usage increment)
- `repositories/usage-repository.ts` => Postgres persistence
- `infra/postgres.ts` + `infra/redis.ts` => infra clients

## Why both Postgres and Redis?

- Postgres = durable source of truth (plans, API keys, usage snapshots)
- Redis = fast counter operations for high-throughput usage increments
- This mirrors common production architecture patterns

## Docker Setup

- `docker-compose.yml` runs:
  - `api` (Hono)
  - `postgres` (DB)
  - `redis` (cache/counters)

## Learning Path

1. Create key via `POST /api-keys`
2. Consume usage via `POST /usage/consume`
3. Read stats via `GET /stats/:apiKeyId`
4. Inspect Postgres tables (`plans`, `api_keys`, `usage_monthly`)
5. Inspect Redis keys (`usage:<apiKeyId>:<monthStart>`)
6. Change quota values and observe behavior

## Example Requests

```bash
curl -X POST http://localhost:3000/api-keys \
  -H "Content-Type: application/json" \
  -d '{"planName":"Free"}'

curl -X POST http://localhost:3000/usage/consume \
  -H "Content-Type: application/json" \
  -d '{"apiKeyId":"<key-from-previous-step>","units":10}'

curl http://localhost:3000/stats/<key-from-previous-step>
```

## Run

```bash
pnpm docker:up
```
