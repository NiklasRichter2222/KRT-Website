# KRT-Website

Full-stack web application with a **FastAPI** backend and a **React + TypeScript + Vite** frontend (using Mantine UI and TanStack Router/Query).

---

## Prerequisites

- **Python** `>= 3.14` and [**uv**](https://docs.astral.sh/uv/) (for the backend)
- **Node.js** and [**pnpm**](https://pnpm.io/) (for the frontend)

---

## Getting It Running

Run the backend and frontend in two separate terminals.

### 1. Backend (`http://127.0.0.1:8000`)

```bash
cd backend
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
├── backend/                     # Python FastAPI backend
│   ├── main.py                  # FastAPI app instance and API routes (/api/health)
│   ├── pyproject.toml           # Python dependencies & project config
│   └── uv.lock                  # Locked backend dependencies
│
└── frontend/                    # React + TypeScript + Vite frontend
    ├── index.html               # HTML entry point
    ├── vite.config.ts           # Vite, TanStack Router plugin, and /api proxy config
    ├── package.json             # Frontend dependencies and npm scripts
    ├── public/                  # Static files served as-is at / (favicon, icons)
    └── src/
        ├── main.tsx             # App bootstrap (Mantine styles/provider + RouterProvider)
        ├── App.tsx              # Main page layout assembling the Primary sections
        ├── routeTree.gen.ts     # Auto-generated TanStack Router route tree (do not edit)
        ├── routes/              # File-based routes (TanStack Router)
        │   ├── __root.tsx       # Root route wrapper (<Outlet />)
        │   ├── index.tsx        # "/" route (renders App)
        │   └── settings.tsx     # "/settings" route
        ├── assets/              # Bundled images imported into components
        │   ├── hero.png         # Hero background image used in FirstLook
        │   └── gallery/         # Drop gallery images here; auto-loaded by Galery.tsx
        └── components/
            ├── Primary/         # Top-level page sections (in order on the home page)
            │   ├── Header.tsx       # Top navigation / header bar
            │   ├── FirstLook.tsx    # Hero banner section
            │   ├── OpCalendar.tsx   # Operation calendar section
            │   ├── Galery.tsx       # Auto-playing image carousel (reads assets/gallery/)
            │   ├── Videos.tsx       # Grid of embedded YouTube videos
            │   └── Footer.tsx       # Bottom footer section
            └── Secondary/       # Smaller reusable UI components
                └── YtEmbedd.tsx     # 16:9 responsive YouTube iframe wrapper
```
