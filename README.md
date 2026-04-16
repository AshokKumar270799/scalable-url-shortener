# Scalable URL Shortener

Production-ready URL shortener built with a monorepo architecture:
- `apps/api`: Node.js + Express + TypeScript + Prisma + Redis
- `apps/web`: Next.js + TypeScript frontend
- PostgreSQL for persistence, Redis for low-latency read caching

## Architecture

```mermaid
flowchart LR
  U[User Browser] --> W[Next.js Web App]
  W -->|POST /shorten| A[API Service]
  U -->|GET /:shortCode| A

  A -->|Write URL record| P[(PostgreSQL)]
  A -->|Hydrate cache| R[(Redis)]
  A -->|Read-through lookup| R
  A -->|Cache miss fallback| P
  P -->|original URL| A
  A -->|302/307 redirect| U

  subgraph Alias generation
    I[BigInt id] --> B[Base62 encode/decode]
    B --> S[shortCode]
  end

  A --> I
  S --> A
```

## Monorepo Layout

```text
.
├── apps
│   ├── api
│   │   ├── prisma
│   │   │   ├── schema.prisma
│   │   │   └── migrations
│   │   └── src
│   │       ├── app.ts
│   │       ├── index.ts
│   │       ├── lib
│   │       └── services
│   └── web
│       ├── app
│       └── next.config.ts
├── docker-compose.yml
└── package.json
```

## Core Design Decisions

1. **BigInt IDs + Base62 aliases**
   - The API reserves a new PostgreSQL sequence value (`BIGINT`) and converts it to a compact Base62 short code.
   - Base62 supports bi-directional encode/decode and deterministic alias generation.

2. **B-Tree index on short code**
   - `urls.short_code` is uniquely indexed (`idx_urls_short_code_btree`) for fast lookups.

3. **Caching strategy**
   - **Write path**: Store URL in PostgreSQL, then hydrate Redis for immediate hot reads.
   - **Read path**: Redis-first lookup; on miss query PostgreSQL and repopulate Redis (read-through).

## Prerequisites

- Node.js `>=20`
- npm `>=10`
- PostgreSQL `>=16`
- Redis `>=7`

## Local Development

1. Install dependencies at repo root:
   ```bash
   npm install
   ```

2. Create API env file:
   ```bash
   cp apps/api/.env.example apps/api/.env
   ```

3. Create Web env file:
   ```bash
   cp apps/web/.env.example apps/web/.env.local
   ```

4. Run database migrations:
   ```bash
   npm run --workspace @surl/api db:migrate:dev
   ```

5. Start both apps:
   ```bash
   npm run dev
   ```

6. Open:
   - Web: `http://localhost:3000`
   - API health: `http://localhost:4000/health`

## API Endpoints

### `POST /shorten`

Request body:
```json
{
  "url": "https://example.com/path/to/resource"
}
```

Success response (`201`):
```json
{
  "id": "1",
  "shortCode": "1",
  "originalUrl": "https://example.com/path/to/resource",
  "shortUrl": "http://localhost:3000/1"
}
```

### `GET /:shortCode`

- Returns `307` redirect to original URL when found.
- Returns `404` if alias does not exist.
- Returns `400` for malformed short code.

## Docker Deployment

Run all services with Docker Compose:

```bash
docker compose up --build
```

Services:
- `web` on `http://localhost:3000`
- `api` on `http://localhost:4000`
- `postgres` on `localhost:5432`
- `redis` on `localhost:6379`

Stop and remove containers:

```bash
docker compose down
```

Stop and remove containers + DB volume:

```bash
docker compose down -v
```

## Production Notes

- Use managed Redis and PostgreSQL with secure credentials.
- Set `WEB_BASE_URL` to your public domain for canonical short links.
- Add rate limiting and abuse protection before internet exposure.
- Configure observability (metrics, logs, tracing) for latency and cache hit-rate monitoring.
