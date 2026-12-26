# Orson InfoTech

Full-stack company website, training catalog, blog platform, and Admin CMS for **Orson InfoTech**, built with **Next.js (App Router)** and **MariaDB**.

## Tech Stack

- **Frontend & API:** Next.js 16 (App Router + Route Handlers), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons, Yup
- **Database & Auth:** MariaDB (`mariadb`, relational tables + `media_files` BLOB storage), JWT (`jsonwebtoken`), `bcryptjs`

## Prerequisites

- **Node.js** 18+ (recommended 20+)
- **MariaDB** 10.6+ (local or cloud such as SkySQL)

## Environment Setup

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Update `.env` with your database and JWT values:
   ```env
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mariadb_password
   DB_NAME=orsoninfotech

   JWT_SECRET=orson-infotech-change-this-secret-in-production
   ```

> **Note:** After pulling changes to an existing deployment, run `npm run db:seed` against its database before deploying. It adds any new columns and only seeds empty tables.

> **Note:** In production, admin logins work only when `JWT_SECRET` is set to your own value (not one of the examples). Generate one with `openssl rand -hex 32`.

> **Note:** Admin credentials are **not** stored in `.env`. On first visit to `/admin` or `/admin/login`, if no admin exists in the `admins` table, the app automatically opens the **Create Admin Account** setup form.

## Installation & Running Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Initialize database schema & demo data (first run):**
   ```bash
   npm run db:seed
   ```

3. **Start the Next.js development server:**
   ```bash
   npm run dev
   ```
   - Website & API: `http://localhost:3000` (API routes served directly under `/api/*`)

## Running with Docker

Needs Docker with Compose. Starts MariaDB, creates and seeds the database, then serves the production build.

```bash
cp .env.example .env   # then set DOCKER_DB_PASSWORD and DOCKER_JWT_SECRET
docker compose up --build -d
```

Open `http://localhost:3000` (change with `DOCKER_APP_PORT` in `.env`). The database is also reachable on `127.0.0.1:3307` (`DOCKER_DB_PORT`).

| Command | Description |
| --- | --- |
| `docker compose -f compose.yaml -f compose.dev.yaml up --build` | Development mode with hot reload |
| `docker compose logs -f app` | Follow the app logs |
| `docker compose down` | Stop (database is kept) |
| `docker compose down -v` | Stop and **delete the database** |

## Deploying to Vercel

1. Push the repository to GitHub/GitLab/Bitbucket and import it into Vercel.
2. Add your environment variables in Vercel Project Settings (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`).
3. Deploy using the default Next.js build command (`npm run build` / `next build`).

## Admin CMS First-Time Setup

1. Start the app and open `/admin` (or `/admin/login`).
2. When the `admins` table is empty, the **Create Admin Account** screen appears automatically—enter your admin email, password, and confirm password to create your administrator account and sign in.
3. Use the CMS tabs (**Hero Stats**, **Services**, **Projects**, **Training**, **Blogs**, **Team & Inbox**) to manage site content, uploaded media (up to 4MB per image), team members, course inquiries, and contact messages.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run Next.js dev server |
| `npm run build` | Build Next.js application for production |
| `npm run start` | Start Next.js production server |
| `npm run db:seed` | Initialize database schema and seed demo data |
| `npm run lint` | Run ESLint across the codebase |

## Key Routes

- `/` — Home (Hero stats, services, featured projects, featured training, latest blogs, CTA)
- `/about` — Company values & team members
- `/projects` — Portfolio with category filtering & 12-item Load More pagination
- `/training` — Training catalog with search, difficulty level filter, 12-item Load More pagination & quick inquiry modal
- `/blog` & `/blog/[slug]` — Engineering blog with search, category filter & 12-item Load More pagination
- `/contact` — Contact form & company contact details
- `/admin` & `/admin/login` — Admin CMS dashboard & authentication / first-time setup
- `/api/*` — Next.js App Router API endpoints
