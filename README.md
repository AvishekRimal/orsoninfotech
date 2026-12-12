# Orson InfoTech

Full-stack company website, training catalog, blog platform, and Admin CMS for **Orson InfoTech**, built with **Next.js (App Router)**, **Express**, and **MariaDB**.

## Tech Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons, Yup
- **Backend API:** Express 5, TypeScript, MariaDB (`mariadb`), JWT (`jsonwebtoken`), `bcryptjs`, Multer
- **Database:** MariaDB (relational tables + `media_files` BLOB storage for uploaded images)

## Prerequisites

- **Node.js** 18+ (recommended 20+)
- **MariaDB** 10.6+ running locally or remotely

## Environment Setup

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Update `.env` with your local database and JWT values:
   ```env
   PORT=5000
   BACKEND_URL=http://127.0.0.1:5000
   FRONTEND_URL=http://localhost:3000

   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mariadb_password
   DB_NAME=orsoninfotech

   JWT_SECRET=orson-infotech-change-this-secret-in-production
   ```

> **Note:** Admin credentials are **not** stored in `.env`. On first visit to `/admin` or `/admin/login`, if no admin exists in the `admins` table, the app automatically opens the **Create Admin Account** setup form.

## Installation & Running Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start both the Next.js frontend and Express API:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:3000`
   - Backend API: `http://127.0.0.1:5000` (proxied automatically via `/api/*` in `next.config.ts`)

   On startup, the Express API automatically initializes the MariaDB schema (`initializeSchema`) and seeds initial content if tables are empty (`seedDatabaseIfEmpty`).

3. **(Optional) Seed database manually:**
   ```bash
   npm run db:seed
   ```

## Admin CMS First-Time Setup

1. Start the app with `npm run dev`.
2. Open `http://localhost:3000/admin` (or `/admin/login`).
3. When the `admins` table is empty, the **Create Admin Account** screen appears automatically—enter your admin email, password, and confirm password to create your administrator account and sign in.
4. Use the CMS tabs (**Hero Stats**, **Services**, **Projects**, **Training**, **Blogs**, **Team & Inbox**) to manage site content, uploaded media, team members, course inquiries, and contact messages.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run Express API (`5000`) and Next.js (`3000`) concurrently |
| `npm run dev:web` | Run Next.js dev server only |
| `npm run dev:api` | Run Express API server with `tsx watch` |
| `npm run build` | Compile Express API (`server/dist`) and build Next.js for production |
| `npm run build:api` | Compile TypeScript for the Express backend |
| `npm run start` | Start compiled Express API and Next.js production server |
| `npm run db:seed` | Run database schema init and seed CLI |
| `npm run lint` | Run ESLint across the codebase |

## Key Routes

- `/` — Home (Hero stats, services, featured projects, featured training, latest blogs, CTA)
- `/about` — Company values & team members
- `/projects` — Portfolio with category filtering & 12-item Load More pagination
- `/training` — Training catalog with search, difficulty level filter, 12-item Load More pagination & quick inquiry modal
- `/blog` & `/blog/[slug]` — Engineering blog with search, category filter & 12-item Load More pagination
- `/contact` — Contact form & company contact details
- `/admin` & `/admin/login` — Admin CMS dashboard & authentication / first-time setup
