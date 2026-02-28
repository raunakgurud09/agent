## Core API (Hono + Drizzle + Postgres)

### Run

```sh
bun run dev
```

App runs at `http://localhost:3000` by default.

### Environment

`DATABASE_URL` is required.

Example:

```env
DATABASE_URL=postgres://appuser:apppassword@localhost:5432/appdb
PORT=3000
```

### Structure

- `src/config` - runtime env/config
- `src/db` - drizzle client, schema, DB init
- `src/modules/users` - user CRUD (routes, service, repository, validation)
- `src/common` - shared errors and HTTP error mapping

### Endpoints

- `GET /health`
- `POST /users`
- `GET /users`
- `GET /users/:id`
- `PATCH /users/:id`
- `DELETE /users/:id`
