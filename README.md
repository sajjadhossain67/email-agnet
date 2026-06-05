# Email AI Agent – NestJS Backend

## Quick Start

```bash
cp .env.example .env
npm install
npm run start:dev
```

Or with Docker:
```bash
docker compose up --build
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/dashboard/notifications` | Get all notifications |
| GET | `/api/dashboard/stats` | Get counts by priority/category |
| PATCH | `/api/dashboard/notifications/:id/read` | Mark as read |
| POST | `/api/dashboard/poll` | Manually trigger email poll |
| DELETE | `/api/dashboard/notifications` | Clear all notifications |

## Configuration

Copy `.env.example` → `.env` and set:

- `EMAIL_SOURCE_TYPE` — `mock` (default) or `imap`
- `AI_PROVIDER` — `rule-based` (default), `openai`, or `ollama`
- See `.env.example` for all options
