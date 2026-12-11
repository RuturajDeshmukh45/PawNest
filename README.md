# PawNest — Smart Pet Health & Care Management Platform

A full-stack pet-care management platform built from the project synopsis: digital medical records, vaccination & medicine reminders, veterinary appointment booking, secure role-based access, real-time chat, and an admin panel.

---

## Tech Stack

- **Frontend:** React 18 (Vite), React Router, Tailwind CSS, React Hook Form + Zod, Zustand, Axios, Socket.IO client
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL via Sequelize ORM (SQLite supported out of the box for zero-setup local runs)
- **Real-time:** Socket.IO (chat + live notifications)
- **Auth:** JWT (access + refresh tokens with rotation) + bcrypt
- **Scheduling:** node-cron (daily vaccination/medicine reminder checks)

---

## Project Structure

```text
pawnest/
├── backend/              Express API, Sequelize models, Socket.IO, cron jobs
│   ├── src/
│   │   ├── config/       Database config (postgres / sqlite)
│   │   ├── models/       Sequelize models + associations
│   │   ├── controllers/  Route handlers
│   │   ├── routes/       Express routers
│   │   ├── middleware/   Auth, validation, error handling, uploads
│   │   ├── validators/   Zod request-body schemas
│   │   ├── sockets/      Socket.IO server + auth
│   │   ├── jobs/         node-cron reminder jobs
│   │   ├── seed.js       Demo data seeder
│   │   ├── createAdmin.js Safe single-admin creation script
│   │   ├── app.js        Express app setup
│   │   └── server.js     Entry point
│   └── .env.example
└── frontend/             React (Vite) single-page app
    ├── vite.config.js    Dev server & dynamic proxy to backend/.env PORT
    └── src/
        ├── api/          Axios instance with auth/refresh interceptors
        ├── store/        Zustand auth store
        ├── lib/          Socket.IO client
        ├── components/   Shared UI + layout
        └── pages/        Auth, dashboard, pets, vets, appointments, chat, admin
```

---

## Complete Setup Guide (New Device)

Because `node_modules/`, `.env`, `data/`, `uploads/`, and `*.sqlite` are gitignored, follow these steps whenever you clone or move the project to a new device.

### Prerequisites

- **Node.js** (v18 or newer) and **npm**
- **PostgreSQL** (optional — only needed if you choose `DB_DIALECT=postgres`; you can use SQLite with zero external database setup)

---

### 1. Backend Setup (`pawnest/backend`)

Open a terminal inside `pawnest/backend`:

```bash
cd pawnest/backend
npm install
```

#### Create the `.env` file

Copy `.env.example` to `.env`:

- **Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```
- **macOS / Linux / Git Bash:**
  ```bash
  cp .env.example .env
  ```

Open `backend/.env` and configure it using **one** of the two database options below:

#### Option A: Quick Local Setup with SQLite (Recommended for fast setup)

No external database server is required. Set `DB_DIALECT=sqlite` in `backend/.env`:

```env
PORT=3000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

DB_DIALECT=sqlite
SQLITE_STORAGE=./data/pawnest.sqlite

JWT_ACCESS_SECRET=change_this_access_secret
JWT_REFRESH_SECRET=change_this_refresh_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

#### Option B: PostgreSQL Setup

1. Make sure PostgreSQL is running, then create the database (via `psql` or pgAdmin):
   ```sql
   CREATE DATABASE pawnest;
   ```
2. Update `backend/.env` with your PostgreSQL credentials:
   ```env
   PORT=3000
   NODE_ENV=development
   CLIENT_URL=http://localhost:5173

   DB_DIALECT=postgres
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=pawnest
   DB_USER=postgres
   DB_PASSWORD=your_postgres_password

   JWT_ACCESS_SECRET=change_this_access_secret
   JWT_REFRESH_SECRET=change_this_refresh_secret
   JWT_ACCESS_EXPIRES_IN=15m
   JWT_REFRESH_EXPIRES_IN=7d
   ```

> **Note:** `PORT` can be `3000`, `5000`, or any free port (`server.js` defaults to `3000` if `PORT` is unset). Keep `CLIENT_URL` matched to the URL shown by Vite when you start the frontend (usually `http://localhost:5173`, or `http://localhost:5174` if `5173` is already in use).

#### Seed Demo Data or Create an Admin (Optional)

- **Seed sample accounts & demo records** (⚠️ **drops and recreates all tables** — only use on a fresh/dev database):
  ```bash
  npm run seed
  ```
- **Create or reset just an Admin account** (safe — never wipes existing data):
  ```bash
  npm run create-admin
  # Or pass custom credentials:
  npm run create-admin -- admin@yourclinic.com YourPassword123
  ```

#### Start the Backend Server

```bash
npm run dev
```

You should see logs confirming:
- `Database connection established (...)`
- `Database models synchronized.`
- `PawNest API server running on port 3000` (or whichever `PORT` you set in `backend/.env`)

To verify the backend directly, open `http://localhost:3000/` in a browser — it returns `{"success":true,"message":"Welcome to the PawNest API."}`.

---

### 2. Frontend Setup & Connecting to the Backend (`pawnest/frontend`)

Open a **second terminal** inside `pawnest/frontend`:

```bash
cd pawnest/frontend
npm install
npm run dev
```

Vite starts the app at **http://localhost:5173** (or the next available port such as `5174` if `5173` is busy).

#### How Frontend Connects to Backend

- You do **not** need a frontend `.env` file for local development.
- `src/api/axios.js` calls `/api` and `src/lib/socket.js` connects to `/socket.io` on the same origin.
- `frontend/vite.config.js` automatically reads `PORT` from `../backend/.env` and proxies `/api`, `/uploads`, and `/socket.io` to `http://localhost:<PORT>` (falling back to `http://localhost:3000` if `backend/.env` is missing).
- If you ever run the backend on a different port or host without using `backend/.env`, override the proxy target with `VITE_API_TARGET`:
  - **Windows (PowerShell):**
    ```powershell
    $env:VITE_API_TARGET="http://localhost:4000"; npm run dev
    ```
  - **macOS / Linux / Git Bash:**
    ```bash
    VITE_API_TARGET=http://localhost:4000 npm run dev
    ```
- **Important:** If you change `PORT` in `backend/.env`, restart **both** the backend and frontend (`npm run dev`) so Vite reloads the updated proxy target.

---

### Demo Accounts (Available After `npm run seed`)

| Role  | Email               | Password  |
|-------|---------------------|-----------|
| Owner | owner@pawnest.com   | Owner@123 |
| Vet   | vet@pawnest.com     | Vet@123   |
| Admin | admin@pawnest.com   | Admin@123 |

---

## Troubleshooting on a New Device

- **Port conflict (`EADDRINUSE`) or requests hitting another app on your machine:**
  - Change `PORT` in `backend/.env` (for example `PORT=3001`), then restart both `backend` and `frontend` so `vite.config.js` proxies to the new port.
- **Frontend opens on `http://localhost:5174` (because `5173` is busy):**
  - Update `CLIENT_URL=http://localhost:5174` in `backend/.env` and restart the backend so CORS and Socket.IO match the active frontend origin.
- **PostgreSQL connection error (`ECONNREFUSED` or password auth failed):**
  - Confirm the PostgreSQL service is running, the `pawnest` database exists, and `DB_USER` / `DB_PASSWORD` in `backend/.env` are exact. If you want zero DB setup, switch `DB_DIALECT=sqlite` in `backend/.env`.
- **Login/Register returns `400` or unexpected errors from another service:**
  - Check the terminal running `backend` (`npm run dev`) to confirm requests are reaching PawNest's backend. If nothing logs there, another process is listening on the proxy port — change `PORT` in `backend/.env` and restart `frontend`.
- **Schema notes (`server.js`):**
  - `server.js` uses `sequelize.sync()`, which only creates missing tables and never drops existing ones. Set `FORCE_SYNC=true` in `.env` only when you intentionally want to wipe and recreate all tables.

---

## Environment Variables Reference (`backend/.env`)

See `backend/.env.example` for the template:
- `PORT` — Backend HTTP & Socket.IO port (default `3000` in `server.js`, `5000` in `.env.example`).
- `CLIENT_URL` — Frontend origin allowed by Express CORS and Socket.IO (e.g., `http://localhost:5173`).
- `DB_DIALECT` — `"postgres"` or `"sqlite"`.
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` — **Change these before deploying.**
- `CLOUDINARY_*` — Optional; if left blank, file uploads (pet photos, documents, vaccination certificates) are stored locally under `backend/uploads/` and served at `/uploads/<filename>`.

### Deploying Frontend and Backend Separately

If you deploy the frontend and backend to different domains in production (without Vite's dev proxy):
1. Update `baseURL` in `frontend/src/api/axios.js` to your deployed API URL (e.g., `https://api.example.com/api`).
2. Update the Socket.IO server URL in `frontend/src/lib/socket.js`.
3. Set `CLIENT_URL` in `backend/.env` to your deployed frontend's exact origin.

---

## What's Implemented

- **Authentication:** register/login, JWT access + refresh tokens with rotation, logout, password reset flow (token-based)
- **Role-based access:** Owner, Veterinarian, Admin — enforced on every protected route
- **Pet management:** add/edit/remove pets, breed/DOB/weight/allergies/microchip, emergency info view
- **Medical records:** diagnosis, treatment, notes per visit
- **Vaccinations:** due dates, status (upcoming/completed/overdue), automatic reminder notifications via a daily cron job
- **Prescriptions:** dosage, frequency, duration, active/inactive tracking
- **Appointment booking:** request → vet confirms/declines → complete/cancel, with notifications on every status change
- **Real-time chat:** Socket.IO-powered messaging between owners and vets, with live notification badges
- **Reviews:** owners can rate vets after a visit (feeds into the vet's average rating)
- **Admin panel:** platform-wide stats, user management, veterinarian verification queue
- **File uploads:** local-disk storage out of the box, Cloudinary-ready

## What's Intentionally Scoped Out (Future Scope)

Grooming service booking, AI symptom assistant, wearable/IoT integration, payment gateway integration, and multi-clinic support were listed as future enhancements in the synopsis rather than the MVP scope — they are not implemented here, but the data model (`Pet`, `Appointment`, `User` roles) is structured so they could be added without a rewrite.
