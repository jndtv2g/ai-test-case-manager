# AI Test Case Manager

A web app for managing software test cases. Signed-in users can create projects, list the ones they belong to, and open a project they are a member of. The creator is stored as OWNER.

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

This creates the `User`, `Invite`, `Project`, and `ProjectMember` tables.

### 5. Start the Next.js development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign in, then create a project from the home page.

## Project layout

```
app/(auth)/          Login and register (public)
app/(app)/           Signed-in pages (projects, invites)
app/api/auth/        Auth.js route handlers
auth.ts              Auth.js config (JWT session + credentials)
proxy.ts             Redirects guests to /login (UX only)
lib/actions/         Server Actions
lib/db/              Prisma client singleton
lib/services/        Business rules (register, invites, projects)
lib/validations/     Shared Zod schemas
prisma/              Database schema and migrations
```

## What is not in this milestone

Test cases, adding project members in the UI, edit/delete project, search, AI features, CI/CD, and Vercel/Neon deployment come later.
