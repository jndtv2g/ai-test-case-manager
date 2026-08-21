# AI Test Case Manager

A web app for managing software test cases. The current milestone is authentication: email/password login, first user as admin, and invite-only signup after that.

## Prerequisites

- Node.js 20.19 or later (Node 22+ is fine)
- npm (comes with Node.js)
- Docker and Docker Compose, for the local PostgreSQL database (Docker Desktop, or Homebrew `docker` + Colima)

## Setup

### 1. Install dependencies

```bash
npm install
```

`npm install` also generates the Prisma Client (`postinstall`).

### 2. Start local PostgreSQL

```bash
npm run db:up
```

This starts PostgreSQL 16 in Docker, listening on `localhost:5432`. The database name is `tcm`, user `postgres`, password `postgres`.

Stop it with `npm run db:down`.

### 3. Configure environment variables

```bash
cp .env.example .env
```

Then set `AUTH_SECRET` to a long random value:

```bash
npx auth secret
```

Or generate one with `openssl rand -base64 32` and paste it into `.env`. The default `DATABASE_URL` matches the Docker Compose database.

### 4. Apply database migrations

```bash
npx prisma migrate dev
```

This creates the `User` and `Invite` tables.

### 5. Start the Next.js development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The first visit should send you to `/login`. Create the first admin account at `/register`.

## Project layout

```
app/(auth)/          Login and register (public)
app/(app)/           Signed-in pages
app/api/auth/        Auth.js route handlers
auth.ts              Auth.js config (JWT session + credentials)
proxy.ts             Redirects guests to /login (UX only)
lib/actions/         Server Actions
lib/db/              Prisma client singleton
lib/services/        Business rules (register, invites)
lib/validations/     Shared Zod schemas
prisma/              Database schema and migrations
```

## What is not in this milestone

Projects, test cases, search, AI features, CI/CD, and Vercel/Neon deployment come later.
