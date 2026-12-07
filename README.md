# KRT-Website

Full-stack web application with a **FastAPI** backend and a **React + TypeScript + Vite** frontend (using Mantine UI and TanStack Router/Query).

Includes a public homepage (hero banner with upcoming events, operation calendar with timezone switcher, image gallery, and embedded videos), an admin panel (`/admin`) protected by Discord OAuth2 (`/login`) for managing events, and an API key–authenticated bot interface.

---

## Prerequisites

- **Python** `>= 3.14` and [**uv**](https://docs.astral.sh/uv/) (for the backend)
- **Node.js** and [**pnpm**](https://pnpm.io/) (for the frontend)
- **Docker** & **Docker Compose** (optional, for containerized deployment)

---

## Getting It Running (Local Development)

Run the backend and frontend in two separate terminals.

### 1. Backend (`http://127.0.0.1:8000`)

Copy the example environment file and configure at least `SECRET_KEY` (must be at least 32 characters, e.g. `openssl rand -hex 32`):

```bash
cd backend
cp .env.example .env
uv sync
uv run fastapi dev main.py
```

- Health check endpoint: `GET http://127.0.0.1:8000/api/health`
- Interactive API docs: `http://127.0.0.1:8000/docs`

### 2. Frontend (`http://localhost:5173`)

```bash
cd frontend
pnpm install
pnpm dev
```

Vite is configured in `frontend/vite.config.ts` to proxy all `/api/*` requests to `http://127.0.0.1:8000`, so the frontend can call `/api/...` directly during development.

### Useful Frontend Scripts

Run from `frontend/`:

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Vite dev server |
| `pnpm build` | Type-check (`tsc -b`) and build for production |
| `pnpm preview` | Preview the production build locally |
| `pnpm lint` | Run ESLint across the frontend |
| `pnpm lint:fix` | Run ESLint with auto-fix |

---

## Configuration

### Backend Environment Variables (`backend/.env` or Docker Compose)

| Variable | Description | Default |
| --- | --- | --- |
| `SECRET_KEY` | **Required.** Random secret (`>= 32` chars) used to sign JWT session cookies | — |
| `DISCORD_CLIENT_ID` | Discord OAuth2 application client ID | `""` |
| `DISCORD_CLIENT_SECRET` | Discord OAuth2 application client secret | `""` |
| `DISCORD_REDIRECT_URI` | OAuth2 callback URL registered in Discord | `http://localhost:8000/api/auth/discord/callback` |
| `ALLOWED_DISCORD_IDS` | Comma-separated Discord user IDs allowed to access `/admin` | `""` |
| `BOT_API_KEY` | Static API key for external bot requests (`X-API-Key` header) | `""` |
| `FRONTEND_URL` | Frontend origin used for CORS and post-login redirects | `http://localhost:5173` |
| `COOKIE_SECURE` | Set to `true` when serving behind HTTPS in production | `false` |
| `SESSION_EXPIRE_MINUTES` | Session cookie lifetime in minutes | `1440` (24h) |

### Frontend Site Config (`frontend/config.yaml`)

Static links and embeds are configured in `frontend/config.yaml` (loaded at build time via `frontend/src/config.ts`):

- `dclink` — Discord invite link
- `ytembedd1` – `ytembedd4` — YouTube embed URLs displayed in the Videos section

---

## API Overview

| Method & Path | Auth | Description |
| --- | --- | --- |
| `GET /api/health` | Public | Backend health check |
| `GET /api/events/` | Public | List all events from `events.json` |
| `POST /api/events/` | User or Bot | Create a new event |
| `PUT /api/events/?id=...` | User or Bot | Update an existing event |
| `DELETE /api/events/?id=...` | User or Bot | Delete an event |
| `GET /api/auth/discord/login` | Public | Start Discord OAuth2 login flow |
| `GET /api/auth/discord/callback` | Public | OAuth2 callback; sets `krt_session` HttpOnly cookie |
| `GET /api/auth/me` | User | Return the authenticated Discord user |
| `POST /api/auth/logout` | Public | Clear the session cookie |
| `GET /api/bot/health` | Bot (`X-API-Key`) | Authenticated health check for the external bot |

---

## Running with Docker

Pre-built images are published to GitHub Container Registry (`ghcr.io`) on pushes to `main` via `.github/workflows/docker-build.yml`.

1. Copy the example compose file:

```bash
cp example.docker-compose.yaml docker-compose.yaml
```

2. Fill in the secrets and Discord OAuth settings under `services.backend.environment` in `docker-compose.yaml` (update `DISCORD_REDIRECT_URI`, `FRONTEND_URL`, and `COOKIE_SECURE` if deploying behind HTTPS on a domain).
3. Pull and start the containers:

```bash
docker compose up -d
```

- **Website & API**: `http://localhost` (Nginx serves the frontend on port `80` and proxies `/api/*` internally to the backend container)

> To persist `events.json` on the host, create an `events.json` file (for example, `cp backend/events.json events.json`) and uncomment the `volumes` section in `docker-compose.yaml`.

To build the images locally instead:

```bash
docker build -t krt-website-backend ./backend
docker build -t krt-website-frontend ./frontend
```

---

## What Is Where

```text
KRT-Website/
├── .github/workflows/
│   └── docker-build.yml             # CI workflow to build & push Docker images to ghcr.io on main
├── example.docker-compose.yaml      # Example Docker Compose stack (frontend + backend)
│
├── backend/                         # Python FastAPI backend
│   ├── Dockerfile                   # Backend container image (Python 3.14 + uv + uvicorn)
│   ├── main.py                      # Entry point re-exporting app.main:app
│   ├── pyproject.toml               # Python dependencies & project config
│   ├── uv.lock                      # Locked backend dependencies
│   ├── .env.example                 # Example environment variables for local dev
│   ├── events.json                  # JSON file storing operation calendar events
│   └── app/
│       ├── main.py                  # FastAPI app, CORS middleware, and /api + /api/auth routers
│       ├── models.py                # Pydantic models (DiscordUser)
│       ├── api/
│       │   ├── router.py            # Aggregates API route modules
│       │   └── routes/
│       │       ├── health.py        # GET /api/health
│       │       ├── events.py        # CRUD routes for /api/events/
│       │       └── bot.py           # Bot-only routes under /api/bot/
│       └── auth/
│           ├── router.py            # Auth router wrapper
│           ├── auth.py              # Discord OAuth2 login/callback, /me, /logout
│           └── helpers.py           # Env loading, JWT session cookies, allowlist, X-API-Key checks
│
└── frontend/                        # React + TypeScript + Vite frontend
    ├── Dockerfile                   # Multi-stage build (Node 24 + pnpm -> Nginx Alpine)
    ├── nginx.conf                   # Nginx SPA routing and /api reverse proxy config
    ├── config.yaml                  # Discord link and YouTube embed URLs
    ├── index.html                   # HTML entry point
    ├── vite.config.ts               # Vite, TanStack Router plugin, and /api dev proxy config
    ├── package.json                 # Frontend dependencies and npm scripts
    ├── public/                      # Static files served as-is at / (favicon, icons)
    └── src/
        ├── main.tsx                 # App bootstrap (Mantine styles/provider + RouterProvider)
        ├── App.tsx                  # Main page layout assembling the Primary sections
        ├── config.ts                # Typed YAML loader for frontend/config.yaml
        ├── global.css               # Global theme CSS variables and styles
        ├── routeTree.gen.ts         # Auto-generated TanStack Router route tree (do not edit)
        ├── types/
        │   └── types.tsx            # Shared TypeScript interfaces (e.g. UpcomingEvent)
        ├── routes/                  # File-based routes (TanStack Router)
        │   ├── __root.tsx           # Root route wrapper (<Outlet />)
        │   ├── index.tsx            # "/" public home page (renders App)
        │   ├── login.tsx            # "/login" Discord OAuth2 admin login page
        │   └── admin.tsx            # "/admin" protected event management panel
        ├── assets/                  # Bundled images imported into components
        │   ├── hero.png             # Hero background image used in FirstLook
        │   ├── krt logo.webp        # KRT logo used in header & login page
        │   └── gallery/             # Drop gallery images here; auto-loaded by Gallery.tsx
        └── components/
            ├── Primary/             # Top-level page sections
            │   ├── Header.tsx       # Public top navigation bar
            │   ├── AdminHeader.tsx  # Admin panel header bar
            │   ├── FirstLook.tsx    # Hero banner & upcoming events overlay
            │   ├── OpCalendar.tsx   # Operation calendar with UTC-based timezone switcher
            │   ├── EditEvent.tsx    # Event create/edit/delete form for /admin
            │   ├── Gallery.tsx      # Auto-playing image carousel (reads assets/gallery/)
            │   ├── Videos.tsx       # Grid of embedded YouTube videos
            │   └── Footer.tsx       # Bottom footer section
            └── Secondary/           # Smaller reusable UI components
                ├── DimmingBackground.tsx   # Background overlay component
                ├── OpCalendarBar.tsx       # Calendar toolbar / controls
                ├── OpCalendarBarModal.tsx  # Event detail modal
                ├── UpcomingEvents.tsx      # Upcoming events list
                └── YtEmbedd.tsx            # 16:9 responsive YouTube iframe wrapper
```
