<div align="center">

# 🛡️ StreamGuard

### Real-time monitoring for IPTV and live HLS streams.

StreamGuard checks IPTV and HLS streams in the background, tracks uptime, detects failures,
stores logs, and gives you a clean real-time dashboard.

<br/>

![React](https://img.shields.io/badge/React-18-061d2a?logo=react&logoColor=22d3ee)
![Vite](https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-3-0f172a?logo=tailwindcss&logoColor=22d3ee)
![Node](https://img.shields.io/badge/Node.js-Express-1a3a1a?logo=node.js&logoColor=22c55e)
![Postgres](https://img.shields.io/badge/PostgreSQL-Prisma-0b2a4a?logo=prisma&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-22d3ee)

</div>

---

## 📸 Screenshots

> Add your screenshots to the [`/screenshots`](./screenshots) folder and they will render here.

| Dashboard | Channels | Incidents |
| --- | --- | --- |
| ![Dashboard](./screenshots/dashboard.png) | ![Channels](./screenshots/channels.png) | ![Incidents](./screenshots/incidents.png) |

---

## 📖 Description

**StreamGuard** is a SaaS-style monitoring dashboard for IPTV / live-stream operators. You register,
add HLS/M3U8 stream URLs, and StreamGuard probes them in the background on a schedule — verifying the
HTTP response, validating the HLS playlist, and measuring response time. It records every check,
opens incidents when a channel goes **offline** or **degraded**, resolves them automatically when the
stream recovers, computes uptime percentages, and surfaces it all in a clean dark dashboard with
charts, filterable tables, and CSV report exports.

It is built to feel like a real product (think UptimeRobot / Grafana / Cloudflare dashboard), not a
school project.

---

## ✨ Features

- 🔴 **HLS / M3U8 stream monitoring** — background HTTP probes against each stream URL
- 🟢 **Online / offline status** — live status per channel (`ONLINE`, `OFFLINE`, `DEGRADED`, `UNKNOWN`)
- 🟡 **Degraded stream detection** — flags slow streams above a configurable response-time threshold
- 📈 **Uptime percentage** — computed from each channel's recent check history
- 🕓 **Downtime history & incidents** — auto-opened and auto-resolved incidents with durations
- ⚡ **Response-time tracking** — per-check latency, charted over time
- 🗂️ **Channel groups** — organize channels (News, Sports, Movies, Test Streams, …)
- 📄 **CSV reports** — export check history filtered by date range / channel / group
- 🔔 **Alert-ready architecture** — settings UI scaffolded for Telegram / Email (marked _coming soon_)
- 🔐 **JWT auth** — register / login, per-user data isolation
- 🧱 **Production-minded backend** — helmet, CORS, rate limiting, central error handler, validation

---

## 🛠️ Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18, Vite, React Router v6 |
| **Styling** | Tailwind CSS (custom dark theme) |
| **Charts** | Recharts |
| **Icons** | Lucide React |
| **Backend** | Node.js, Express.js |
| **Database** | PostgreSQL + Prisma ORM |
| **Auth** | JWT + bcrypt (bcryptjs) |
| **Background jobs** | node-cron |
| **HTTP checks** | axios |
| **CSV** | custom CSV serializer |
| **Tooling** | ESLint, Prettier, Docker Compose |

---

## 🏗️ Architecture

```
                         ┌──────────────────────────────┐
                         │   React + Vite + Tailwind     │
   Browser  ◀──────────▶ │   (dashboard, charts, tables) │
                         └───────────────┬──────────────┘
                                         │  REST  (JWT Bearer)
                                         ▼
                         ┌──────────────────────────────┐
                         │   Express API  (/api/*)       │
                         │  auth · channels · groups ·   │
                         │  incidents · dashboard ·      │
                         │  reports · user settings      │
                         └───────┬───────────────┬───────┘
                                 │               │
                  node-cron job  │               │  Prisma ORM
              (every minute)     ▼               ▼
              ┌────────────────────────┐   ┌──────────────┐
              │ streamCheck.service    │   │ PostgreSQL   │
              │  → axios probe HLS     │   │  users,      │
              │ monitoring.service     │   │  channels,   │
              │  → persist check,      │   │  checks,     │
              │    update status,      │   │  incidents,  │
              │    open/resolve        │   │  groups,     │
              │    incidents, uptime   │   │  settings    │
              └────────────────────────┘   └──────────────┘
```

**How monitoring works**

1. You add a stream (name + HLS/M3U8 URL + check interval).
2. A `node-cron` job runs every minute and picks channels whose interval is due.
3. `streamCheck.service` sends an `axios` GET, measures latency, checks the HTTP status, and validates
   the body contains a real HLS playlist (`#EXTM3U`).
4. The result is classified: `ONLINE` / `DEGRADED` (slow) / `OFFLINE` (with a reason: `TIMEOUT`,
   `HTTP_ERROR`, `INVALID_PLAYLIST`, `OFFLINE`).
5. `monitoring.service` saves a `StreamCheck`, updates the channel, recomputes uptime, and
   **opens an incident** on failure / **resolves** it on recovery.

---

## 🚀 Installation

### Prerequisites

- Node.js 18+
- Docker (for PostgreSQL) — or a local PostgreSQL instance

### 1. Clone & configure

```bash
git clone <your-repo-url> streamguard
cd streamguard
```

### 2. Backend

```bash
cd server
npm install
cp .env.example .env          # then edit values if needed (Windows: copy .env.example .env)
docker compose up -d          # starts PostgreSQL (run from repo root, see note below)
npx prisma migrate dev        # create the schema
npx prisma db seed            # load demo data
npm run dev                   # API on http://localhost:5000
```

> `docker-compose.yml` lives at the **repo root**. Run `docker compose up -d` from the root, or
> `docker compose -f ../docker-compose.yml up -d` from `server/`.

### 3. Frontend

```bash
cd client
npm install
cp .env.example .env          # VITE_API_URL defaults to http://localhost:5000/api
npm run dev                   # app on http://localhost:5173
```

Open **http://localhost:5173** and log in with the demo account below.

---

## 🔑 Environment Variables

**`server/.env`**

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/streamguard"
JWT_SECRET="change_this_secret"
JWT_EXPIRES_IN="7d"
PORT=5000
CLIENT_URL="http://localhost:5173"
DEFAULT_TIMEOUT_SECONDS=8
DEFAULT_DEGRADED_THRESHOLD_MS=3000
```

**`client/.env`**

```env
VITE_API_URL="http://localhost:5000/api"
```

---

## 🐳 Docker Compose

PostgreSQL is provided via [`docker-compose.yml`](./docker-compose.yml):

```bash
docker compose up -d      # start
docker compose down       # stop (add -v to wipe the volume)
```

| Setting | Value |
| --- | --- |
| Host / Port | `localhost:5432` |
| User / Password | `postgres` / `postgres` |
| Database | `streamguard` |

---

## 🧬 Prisma Commands

```bash
npx prisma migrate dev        # apply migrations in dev
npx prisma generate           # regenerate the client
npx prisma db seed            # seed demo data
npx prisma studio             # browse the DB in the browser
```

Convenience scripts: `npm run prisma:migrate`, `npm run prisma:generate`, `npm run prisma:seed`,
`npm run prisma:studio`.

---

## 🔌 API Examples

All `/api` routes except `auth/register` and `auth/login` require an `Authorization: Bearer <token>`
header. Errors always return `{ "message": "...", "errors": [] }`.

**Register**

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"fullName":"John Doe","email":"john@example.com","password":"password123"}'
```

**Login**

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@streamguard.dev","password":"password123"}'
# -> { "token": "...", "user": { "id": "...", "fullName": "...", "email": "..." } }
```

**Create a channel**

```bash
curl -X POST http://localhost:5000/api/channels \
  -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"name":"Big Buck Bunny","streamUrl":"https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8","checkIntervalSeconds":60}'
```

**Check a channel right now**

```bash
curl -X POST http://localhost:5000/api/channels/<id>/check-now -H "Authorization: Bearer <token>"
```

**Export a CSV report**

```bash
curl -L "http://localhost:5000/api/reports/export/csv?startDate=2026-06-01&endDate=2026-06-05" \
  -H "Authorization: Bearer <token>" -o report.csv
```

### Endpoint summary

| Method | Route | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in (rate-limited) |
| GET | `/api/auth/me` | Current user |
| GET/PUT | `/api/user/settings` | Monitoring settings |
| PUT | `/api/user/profile` · `/api/user/password` | Update profile / password |
| GET/POST | `/api/channels` | List (search/filter/paginate) / create |
| GET/PUT/DELETE | `/api/channels/:id` | Read / update / delete |
| POST | `/api/channels/:id/check-now` | Manual check (rate-limited) |
| GET/POST/PUT/DELETE | `/api/groups` | Group CRUD |
| GET | `/api/incidents` · `/api/incidents/:id` | Incidents (filterable) |
| GET | `/api/dashboard/stats` · `/api/dashboard/charts` | Dashboard data |
| GET | `/api/reports/export/csv` | CSV export |

---

## 🧪 Demo Login

```
Email:    demo@streamguard.dev
Password: password123
```

The seed creates this user with 4 groups, ~8 channels (public HLS test streams + a couple of
intentionally-broken URLs), 30+ stream checks, and several incidents (offline / degraded / resolved).

---

## 📁 Folder Structure

```
streamguard/
├─ README.md
├─ LICENSE
├─ docker-compose.yml
├─ .gitignore
├─ screenshots/
├─ client/                      # React + Vite + Tailwind frontend
│  ├─ index.html
│  ├─ vite.config.js
│  ├─ tailwind.config.js
│  └─ src/
│     ├─ api/                   # axios + per-resource API clients
│     ├─ components/            # layout, ui, dashboard, tables, charts
│     ├─ context/              # AuthContext
│     ├─ hooks/                 # useAuth, useDebounce
│     ├─ pages/                 # Landing, Login, Dashboard, Channels, …
│     ├─ utils/                 # formatDate, formatDuration, statusColor
│     ├─ App.jsx
│     └─ main.jsx
└─ server/                      # Express + Prisma backend
   ├─ prisma/
   │  ├─ schema.prisma
   │  └─ seed.js
   └─ src/
      ├─ config/                # env, prisma client
      ├─ middleware/            # auth, validation, rate limit, errors
      ├─ routes/                # one router per resource
      ├─ controllers/           # request handlers
      ├─ services/              # auth, streamCheck, monitoring, analytics, csv
      ├─ jobs/                  # monitorChannels cron job
      ├─ utils/                 # asyncHandler, hash, normalizeUrl
      ├─ app.js
      └─ server.js
```

---

## 📦 NPM Scripts

**Backend** (`server/`): `dev`, `start`, `lint`, `format`, `prisma:migrate`, `prisma:generate`,
`prisma:seed`, `prisma:studio`

**Frontend** (`client/`): `dev`, `build`, `preview`, `lint`, `format`

---

## 🔮 Future Improvements

- Telegram, Email, and Slack/Discord webhook alerts
- Real FFmpeg-based stream probing (segment download, bitrate, resolution)
- Multi-user teams & roles
- Public status pages
- Redis queue for distributed checks
- Geo-distributed probes
- SMS alerts & SLA reports
- Production Docker deployment (API + web + DB)

---

## 📝 CV Bullet

> Built **StreamGuard**, a full-stack IPTV/HLS monitoring dashboard using React, Vite, Tailwind CSS,
> Express.js, PostgreSQL, Prisma, JWT authentication, background stream checks, uptime analytics,
> incident tracking, response-time monitoring, and CSV reports.

---

## ⚖️ License

[MIT](./LICENSE) © 2026 StreamGuard
