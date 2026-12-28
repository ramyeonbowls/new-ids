# New IDS

New IDS is the next-generation implementation of the IDS application. The repository contains a React frontend, a Laravel API backend, and a Docker-based environment with PostgreSQL and Nginx.

## Technology Stack

| Area | Technology |
|---|---|
| Backend | PHP 8.5 runtime, Laravel 13, Laravel Passport |
| Frontend | React 19, TypeScript, Vite 8 |
| UI | Tailwind CSS 4, Base UI, shadcn |
| Data fetching | TanStack Query |
| Database | PostgreSQL 17 |
| Web server / runtime | Nginx, FrankenPHP |
| Local environment | Docker Compose |

> The backend Docker image currently uses PHP 8.5. The backend project guidelines also describe the application as PHP 8.4; use the Dockerfile and installed dependencies as the source of truth when setting up the runtime.

## Repository Structure

```text
new-ids/
├── backend/                 # Laravel API application
│   ├── app/
│   ├── database/
│   ├── routes/
│   ├── Dockerfile
│   └── .env.example
├── frontend/                # React + TypeScript application
│   ├── src/
│   ├── tests/
│   ├── Dockerfile
│   └── package.json
├── nginx/                   # Reverse-proxy configuration
├── .agents/                 # Agent skills and project guidance
├── .claude/                 # Claude skills and project guidance
├── compose.yaml             # Main Docker Compose configuration
├── compose.override.yaml    # Local development overrides
├── .env.example             # Docker Compose environment template
├── AGENTS.md                # Repository-level agent instructions
├── BACKEND-AGENTS.md        # Backend development instructions
├── FRONTEND-AGENTS.md       # Frontend development instructions
└── DESIGN.md                # UI design system and guidelines
```

## Requirements

For the Docker-based workflow, install:

- Git
- Docker Engine or Docker Desktop
- Docker Compose v2

For development outside Docker, install the versions required by the project:

- PHP and Composer for the backend
- Node.js and npm for the frontend
- PostgreSQL, unless using the database service from Docker Compose

## Getting Started (Docker)

### 1. Clone the repository

```bash
git clone https://github.com/ramyeonbowls/new-ids.git
cd new-ids
```

### 2. Create environment files

Create the root environment file used by Docker Compose:

```bash
cp .env.example .env
```

Create the Laravel environment file:

```bash
cp backend/.env.example backend/.env
```

### 3. Configure PostgreSQL credentials

Set the database values in the root `.env` file. For example:

```dotenv
APP_PORT=80
DB_DATABASE=app
DB_USERNAME=app
DB_PASSWORD=change-this-password
DB_HOST_PORT=127.0.0.1:5432
```

Update the corresponding database settings in `backend/.env` so they match the root `.env` values:

```dotenv
DB_CONNECTION=pgsql
DB_HOST=database
DB_PORT=5432
DB_DATABASE=app
DB_USERNAME=app
DB_PASSWORD=change-this-password
```

`DB_HOST=database` is the Docker Compose service name and should be used by the backend container. Do not use `localhost` for the database host from inside the backend container.

Keep real credentials in local environment files only. Do not commit `.env` files.

### 4. Start the development environment

```bash
docker compose up -d --build
```

Docker Compose automatically loads `compose.override.yaml` alongside `compose.yaml`. The override configures the frontend Vite development server and mounts the source directories for local development.

Open:

- Application: `http://localhost` (or the port configured by `APP_PORT`)
- Frontend Vite server: `http://localhost:5173` (or the port configured by `FRONTEND_DEV_PORT`)

The Nginx service routes `/api/` requests to Laravel and other requests to the frontend.

### 5. View logs and stop the environment

```bash
# View service status
docker compose ps

# Follow logs
docker compose logs -f

# Follow a specific service
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f database

# Stop containers (keep named volumes)
docker compose down

# Stop containers and delete database/storage volumes
# WARNING: this permanently removes the data stored in those volumes.
docker compose down -v
```

## Production-like Docker Stack

The base `compose.yaml` builds the frontend as static assets and runs the backend with production environment settings. To run only the base configuration, explicitly omit the development override:

```bash
docker compose -f compose.yaml up -d --build
```

Configure the root `.env` and `backend/.env` before starting. The root `.env` must contain `DB_PASSWORD`; Compose requires it to be set.

The base stack exposes the application through Nginx. PostgreSQL data and Laravel storage are persisted in named Docker volumes.

## Running Frontend Checks

Run these commands from the `frontend/` directory:

```bash
npm install
npm run dev
```

Available scripts:

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build the production frontend |
| `npm run lint` | Run ESLint |
| `npm run format` | Format frontend source files |
| `npm run check` | Run TypeScript, ESLint, and Prettier checks |
| `npm run test` | Run frontend tests |
| `npm run preview` | Preview the production build |

## Running Backend Checks

Run these commands from the `backend/` directory after installing Composer dependencies and configuring `backend/.env`:

```bash
composer install
php artisan key:generate
php artisan test
```

Useful Laravel commands:

```bash
# List API and web routes
php artisan route:list

# Run database migrations
php artisan migrate

# Clear cached configuration
php artisan config:clear
```

The backend Docker entrypoint and environment configuration may control migration and Passport setup. Review `backend/.env` before changing `AUTO_MIGRATE` or `SKIP_PASSPORT_SETUP`.

## Architecture and Development Guidelines

- Follow the existing backend and frontend directory structures.
- Read [AGENTS.md](AGENTS.md) before making repository-wide changes.
- For backend work, follow [BACKEND-AGENTS.md](BACKEND-AGENTS.md).
- For frontend work, follow [FRONTEND-AGENTS.md](FRONTEND-AGENTS.md).
- Follow [DESIGN.md](DESIGN.md) for UI design conventions.
- Check existing implementations and installed package versions before introducing new patterns or dependencies.

## Environment Variables

### Root `.env`

| Variable | Purpose | Default |
|---|---|---|
| `APP_PORT` | Host port for the Nginx application entrypoint | `80` |
| `DB_DATABASE` | PostgreSQL database name | `app` |
| `DB_USERNAME` | PostgreSQL username | `app` |
| `DB_PASSWORD` | PostgreSQL password (required) | — |
| `DB_HOST_PORT` | Host binding for PostgreSQL | `127.0.0.1:5432` |
| `FRONTEND_DEV_PORT` | Frontend development server host port | `5173` |

### Backend `backend/.env`

The Laravel environment file contains application settings and the database connection used by Laravel. At minimum, ensure `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, and `DB_PASSWORD` are correct for the selected environment.

For Docker Compose, the database host is `database`. For a database running outside the Compose network, use the host name or address reachable from the backend container.

## Troubleshooting

**The application cannot connect to PostgreSQL**

- Confirm the `database` service is healthy: `docker compose ps`.
- Check that `DB_DATABASE`, `DB_USERNAME`, and `DB_PASSWORD` match between the root `.env` and `backend/.env`.
- From the backend container, use `database` as `DB_HOST`, not `127.0.0.1` or `localhost`.

**The application is not reachable**

- Check service status and logs: `docker compose ps` and `docker compose logs -f`.
- Confirm that the configured `APP_PORT` or `FRONTEND_DEV_PORT` is not already in use.
- Check the Nginx configuration in `nginx/nginx.conf`.

**Frontend changes are not reflected**

- When using the development Compose configuration, check the frontend logs and Vite server.
- For the production-like stack, rebuild the frontend image: `docker compose -f compose.yaml build frontend`.

## License

No repository license has been specified. All rights reserved unless the repository owner adds a license.
