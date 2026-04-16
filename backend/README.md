# Abbey Social Backend

Production-ready Node.js backend using Express, Prisma, PostgreSQL, and TypeScript.

## Stack

- Node.js LTS (20+)
- Express
- PostgreSQL
- Prisma ORM
- TypeScript
- Zod env validation
- JWT access tokens + DB-backed refresh sessions (httpOnly cookie)
- ESLint + Prettier
- Docker + Docker Compose


## Features Included

- Authentication: register, login, refresh, logout, logout-all, current user
- Session handling: refresh token sessions persisted in PostgreSQL
- Accounts: private self account read/update and public profile read
- Relationships: follow/unfollow, followers/following lists, relationship stats
- Security defaults: helmet, CORS, cookie httpOnly, password hashing

## Environment Variables

Copy `.env.example` to `.env` and update:

- `NODE_ENV`
- `PORT`
- `DATABASE_URL`
- `CORS_ORIGIN`
- `JWT_ACCESS_SECRET`
- `ACCESS_TOKEN_TTL` (example: `15m`)
- `REFRESH_TOKEN_TTL_DAYS` (example: `15`)
- `COOKIE_SECURE` (`true` in production behind HTTPS)

## Local Development (Windows-friendly)

1. Open terminal in `backend`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start PostgreSQL (Docker):
   ```bash
   docker compose up -d db
   ```
4. Create `.env` from `.env.example` and update values if needed.
5. Generate Prisma client + run Prisma migrations:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init_auth_accounts_relationships
   ```
6. Start dev server:
   ```bash
   npm run dev
   ```

API endpoints:
- `GET /`
- `GET /api/health`

## API Endpoints

Base URL: `/api`

### Auth

- `POST /auth/register`
  - Body: `{ "email", "password", "name?", "username" }`
- `POST /auth/login`
  - Body: `{ "email", "password" }`
- `POST /auth/refresh`
  - Uses refresh session cookie
- `POST /auth/logout`
- `POST /auth/logout-all` (auth required)
- `GET /auth/me` (auth required)

### Accounts

- `GET /accounts/me` (auth required)
- `PUT /accounts/me` (auth required)
  - Body fields: `name`, `username`, `bio`, `location`, `website`, `birthday`
- `GET /accounts/:userId`

### Relationships

- `POST /relationships/follow/:userId` (auth required)
- `DELETE /relationships/follow/:userId` (auth required)
- `GET /relationships/followers/:userId`
- `GET /relationships/following/:userId`
- `GET /relationships/me/stats` (auth required)

## Production Deployment (Ubuntu-friendly)

### Option A: Docker

```bash
docker compose up -d --build
```

### Option B: Native Node on Ubuntu

1. Install Node.js 20+ and PostgreSQL.
2. Set environment variables from `.env.example`.
3. Install dependencies:
   ```bash
   npm ci
   ```
4. Generate Prisma client, run migrations, build:
   ```bash
   npx prisma generate
   npx prisma migrate deploy
   npm run build
   ```
5. Start server:
   ```bash
   npm run start
   ```
6. Run behind a process manager (PM2/systemd) and reverse proxy (Nginx/Caddy).
7. Ensure TLS is enabled and set `COOKIE_SECURE=true`.

## Helpful Commands

- `npm run lint`
- `npm run lint:fix`
- `npm run format`
- `npm run build`
- `npm run prisma:migrate`
- `npm run prisma:deploy`
