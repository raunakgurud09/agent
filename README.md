# agent

A small computer-action agent in TypeScript. You give it a request in plain English; it works out what you mean, picks one action, checks that action against a safety policy, and runs it.

```bash
pnpm --filter agent dev -- "open the docs website" --dry-run
```

## How a request flows

```
request
  └─ embed ─▶ vector search over known intents ─▶ top 3 candidates
                                                     │
                     LangChain model picks one tool ◀┘
                                 │
                        safety policy check
                                 │
              open_url │ run_shell │ respond
```

1. **Intent retrieval** (`packages/agent/src/intents`, `src/memory`): the request is embedded and compared by cosine similarity against example utterances for each known intent.
2. **Orchestration** (`src/orchestration`): the top candidates go to a model with the tools bound, and it must choose exactly one tool call. With no `OPENAI_API_KEY` set, a deterministic classifier takes over, so the agent still runs offline.
3. **Safety** (`src/safety`): every action is evaluated before it executes. Destructive shell patterns such as `rm -rf`, `mkfs` and fork bombs are blocked, only `http(s)` URLs can be opened, and `--dry-run` shows what would happen without doing it.
4. **Actions** (`src/actions`): a small registry of handlers: `open_url`, `run_shell` and `respond`.

## What else is in the repo

- `packages/core`: a Hono + Drizzle + Postgres API with a clean routes / service / repository split. See [`index.md`](./index.md) for the usage-tracker design it is growing into (API keys, plans, monthly quotas in Redis).
- `app/cli`: a command-line client for the core API (auth and user commands).
- `docker/`: Postgres and Redis for local development.

## Run it

```bash
pnpm install
pnpm docker:up                              # Postgres + Redis
pnpm dev                                    # core API on :3000
pnpm --filter agent dev -- "<request>" [--dry-run]
```

Set `OPENAI_API_KEY` to use the model-driven orchestrator. `OPENAI_INTENT_MODEL` overrides the model.

## Status

A learning project, and still early. Next up: more action types, an eval set for intent accuracy, and a confirmation step for medium-risk commands.
