# TaskFlow

TaskFlow is a full-stack task management application built with Fastify, React, and PostgreSQL. It includes JWT authentication, task CRUD, status filters, server-side pagination, optional seeded admin and demo-user bootstrapping, Docker support, and basic automated tests for both backend and frontend.

## Architecture

- `backend/`: Fastify REST API using Kysely with PostgreSQL.
- `frontend/`: React + Vite SPA using Material UI and TanStack Query.
- `docker-compose.yml`: Local container setup for PostgreSQL, API, and frontend.

### Backend decisions

- Fastify is used for lightweight routing, plugin-based composition, and fast request handling.
- Kysely keeps SQL explicit while still giving a structured query builder and migration support.
- JWT auth is handled with `@fastify/jwt`, and passwords are hashed with `bcryptjs`.
- Validation is centralized with `zod`, and a shared Fastify error handler converts validation and domain errors into consistent API responses.
- Task listing supports:
  - authenticated user scoping
  - `status` filtering
  - server-side pagination via `page` and `pageSize`
  - admin access to all tasks or a specific assignee via `assigneeId`

### Frontend decisions

- React Context manages the auth session.
- TanStack Query manages remote task data, caching, and mutation refreshes.
- Material UI provides an accessible, responsive component baseline while keeping the UI polished and easy to review.
- The dashboard focuses on the primary workflow: create, edit, toggle, delete, and filter tasks quickly.

## Features

- Sign up and log in with JWT authentication
- Create, update, delete, and list tasks
- Mark tasks as completed or pending
- Filter tasks by status
- Fetch tasks assigned to the authenticated user
- Role-ready authorization with `user` and `admin`
- Server-side pagination for task listing
- Dockerized local environment
- Backend and frontend tests

## Tech stack

- Backend: Node.js, Fastify, Kysely, PostgreSQL, Zod
- Frontend: React, Vite, Material UI, TanStack Query
- Tooling: ESLint, Prettier, Vitest, Node test runner, Docker Compose

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Create local env files from the examples:

```bash
copy backend\\.env.example backend\\.env
copy frontend\\.env.example frontend\\.env
```

Update values if needed. The backend example includes optional seeded accounts:

- email: `admin@example.com`
- password: `admin12345`
- email: `user@example.com`
- password: `user12345`

### 3. Start PostgreSQL

Use a local PostgreSQL instance or run Docker only for the database:

```bash
docker compose up postgres -d
```

### 4. Run migrations

```bash
npm run migrate --workspace backend
```

This command also ensures the optional seeded admin and demo user from `backend/.env` exist.

### 5. Start the app

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`

## Docker setup

To start the full stack with containers:

```bash
docker compose up --build
```

- Frontend: `http://localhost:8080`
- Backend: `http://localhost:3000`
- PostgreSQL: `localhost:5432`

## API documentation

### Auth

- `POST /api/auth/signup`
  - body: `{ "name": "Jane Doe", "email": "jane@example.com", "password": "password123" }`
- `POST /api/auth/login`
  - body: `{ "email": "jane@example.com", "password": "password123" }`
- `GET /api/auth/me`
  - auth required

### Tasks

- `GET /api/tasks?page=1&pageSize=10&status=pending`
  - auth required
  - regular users only receive their own tasks
  - admins can optionally use `assigneeId=<user-id>` or omit it to see all tasks
- `GET /api/tasks/:id`
  - auth required
- `POST /api/tasks`
  - auth required
  - body: `{ "title": "Write docs", "description": "Finalize README", "status": "pending" }`
  - admins may also pass `assignedUserId`
- `PATCH /api/tasks/:id`
  - auth required
  - body can include any of: `title`, `description`, `status`, `assignedUserId`
- `DELETE /api/tasks/:id`
  - auth required

### Users

- `GET /api/users`
  - auth required
  - admin only

### Health

- `GET /health`

## Scripts

### Root

- `npm run dev`
- `npm run build`
- `npm run test`
- `npm run lint`
- `npm run format`

### Backend

- `npm run dev --workspace backend`
- `npm run migrate --workspace backend`
- `npm run test --workspace backend`

### Frontend

- `npm run dev --workspace frontend`
- `npm run build --workspace frontend`
- `npm run test --workspace frontend`

## Notes for reviewers

- The app is structured as a small monorepo for easy local evaluation.
- The backend is plain modern JavaScript to reduce setup friction while keeping the architecture modular.
- The seeded admin is optional and only created when `ADMIN_EMAIL` and `ADMIN_PASSWORD` are provided.
- The seeded regular user is optional and only created when `DEMO_USER_EMAIL` and `DEMO_USER_PASSWORD` are provided.
