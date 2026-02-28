# usage-cli

TypeScript CLI client built with Commander.

## Run

From repo root:

```bash
pnpm cli -- --help
```

## Auth Commands (local helpers)

```bash
pnpm cli -- auth register <username> <password>
pnpm cli -- auth login <username> <password>
pnpm cli -- auth whoami
pnpm cli -- auth logout
```

## User Commands (calls API)

```bash
pnpm cli -- users create --first-name John --last-name Doe --age 28 --email john@example.com
pnpm cli -- users list
pnpm cli -- users get 1
pnpm cli -- users update 1 --first-name Johnny --age 29
pnpm cli -- users delete 1
```

## API URL

Defaults to `http://localhost:3000`.

Override:

```bash
API_BASE_URL=http://localhost:3000 pnpm cli -- users list
```

## Notes

- `auth` commands are local-only and store session data in `app/cli/.data/`.
- `users` commands require login and call your running backend API.
