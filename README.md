# ECashHub 💸

ECashHub is a smart profit tracking system for sari-sari store GCash transactions. It consists of a cross-platform mobile frontend built with Expo and React Native, and a Node.js + Express backend with PostgreSQL.

---

## 📁 Repository Structure

```text
ECashHub/
├── frontend/          # Expo React Native mobile app
├── backend/           # Node.js + Express REST API
├── docker-compose.yml # Spins up backend + PostgreSQL
├── .gitignore
└── .dockerignore
```

---

## 🖥 Backend

### Tech Stack
- **Runtime:** Node.js 20
- **Framework:** Express
- **Language:** TypeScript
- **ORM:** Prisma
- **Database:** PostgreSQL 16
- **Package Manager:** pnpm
- **Container:** Docker

### Structure
```text
backend/
├── prisma/
│   └── schema.prisma      # Database schema (Modules A & B)
├── src/
│   ├── config/            # Environment and app config
│   ├── controllers/       # Route handler logic
│   ├── utils/
│   │   └── prisma.ts      # Prisma singleton client
│   ├── middlewares/
│   │   └── error.middleware.ts
│   ├── routes/
│   │   ├── index.ts       # Main API router
│   │   ├── health.route.ts
│   │   └── auth.route.ts
│   ├── app.ts             # Express app setup
│   └── index.ts           # Server entry point
├── .env
├── Dockerfile
├── package.json
├── pnpm-lock.yaml
└── tsconfig.json
```

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [pnpm](https://pnpm.io/) (v10+) — for running Prisma CLI locally

### Setup & Running

**1. Install dependencies locally** (needed for Prisma CLI)
```bash
cd backend
pnpm install
```

**2. Start with Docker from the root**
```bash
cd ..
docker-compose up --build
```

This spins up:
- **PostgreSQL** on port `5432`
- **Backend API** on port `3000`

**3. Run database migrations** (first time or after schema changes)
```bash
cd backend
pnpm db:migrate
```

**4. Verify it's running**
```
GET http://localhost:3000/api/health
```

### Environment Variables
The `.env` file in `backend/` is used for local Prisma CLI commands. Docker Compose injects variables directly into the container.

```dotenv
https://docs.google.com/document/d/1ef5p_2HHjrDSOdjd3IoGtiDPk9tGZiXdqpFe1XSQeN8/edit?tab=t.kqkumfgwszy0
```

> ⚠️ Never commit `.env` to Git.

### Useful Commands
```bash
# Start containers
docker-compose up

# Start in background
docker-compose up -d

# Stop containers
docker-compose down

# View backend logs
docker-compose logs -f backend

# Rebuild after Dockerfile changes
docker-compose up --build

# Run migrations
pnpm db:migrate

# Open Prisma Studio (local DB browser)
pnpm prisma:studio
```

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |

---

## 📱 Frontend

### Tech Stack
- **Framework:** Expo SDK 54
- **Language:** TypeScript
- **Router:** Expo Router v6 (file-based)
- **Package Manager:** pnpm
- **Styling:** React Native Stylesheets with Dark/Light mode

### Structure
```text
frontend/
├── src/
│   ├── app/               # Expo Router pages
│   │   ├── (tabs)/        # Main tab navigation
│   │   ├── _layout.tsx    # Root layout & font loading
│   │   └── +not-found.tsx # 404 handler
│   ├── components/        # Shared UI components
│   │   └── Themed.tsx     # Base components for theme support
│   ├── hooks/             # Custom React hooks
│   │   └── use-color-scheme.ts
│   └── constants/         # Theme constants and global styles
├── assets/
├── app.json
├── package.json
├── pnpm-lock.yaml
└── tsconfig.json
```

### Prerequisites
- [Node.js](https://nodejs.org/) (LTS)
- [pnpm](https://pnpm.io/) (v10+)
- [Expo Go](https://expo.dev/go) app on your Android/iOS device

### Setup & Running

**1. Install dependencies**
```bash
cd frontend
pnpm install
```

**2. Start the development server**
```bash
pnpm expo start --tunnel
```

> Using `--tunnel` is recommended to bypass local network/firewall issues, especially on Android.

**3. Connecting to the backend**

When running outside Docker, use your machine's local IP instead of `localhost`:
- Windows: run `ipconfig` → look for **IPv4 Address**
- Mac/Linux: run `ifconfig` or `ip addr`

```
http://192.168.x.x:3000/api/...
```

### Scripts
```bash
pnpm start          # Start Expo server
pnpm expo start --tunnel  # Start with tunnel (recommended)
pnpm android        # Open on Android emulator
pnpm ios            # Open on iOS simulator
pnpm lint           # Run linting checks
```

---

## ⚠️ Troubleshooting

### "Failed to download remote update"
1. Ensure your phone and computer are on the same Wi-Fi
2. Use tunnel mode: `pnpm expo start --tunnel`
3. Clear Metro cache: `pnpm expo start -c`
4. Check SDK version matches — project uses **SDK 54**

### Cleaning the frontend
```bash
rm -rf node_modules
pnpm install
pnpm expo start -c
```

### Docker issues
```bash
# Full reset (removes volumes and containers)
docker-compose down -v
docker-compose up --build
```