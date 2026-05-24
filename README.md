# ECashHub 💸

ECashHub is a smart profit tracking system for sari-sari store GCash transactions. It consists of a cross-platform mobile frontend built with Expo and React Native, and a Node.js + Express backend with PostgreSQL.

---

## 🚀 Sharing & GitHub Onboarding Guide

If you are cloning this repository to run it on your local machine, follow these instructions to get everything set up smoothly.

### ⚠️ IMPORTANT: Clone Directory Restriction

Because the project's native tooling generates long intermediate C++ build paths, Windows has a hard 260-character path limit that will cause build failures if the project is nested too deeply.

> [!IMPORTANT]
> **You MUST clone this repository into `C:\Dev\`.**
> Ensure your local repository path is precisely:
> ```text
> C:\Dev\ECashHub
> ```
> Cloning into `C:\Users\<username>\Documents\...` or any deeply nested folder **will cause C++ build failures** due to Windows path length limits.

If you are on Mac or Linux, this restriction does not apply.

---

### 🛡️ Understanding `.gitignore` & Restoring Missing Files

To maintain security and prevent bloating, certain files and directories are ignored and **not** committed to Git. Follow the steps below to restore them on your machine.

#### 1. Restore Dependencies (`node_modules`)

**Frontend:**
```bash
cd frontend
npm install
```

**Backend:**
```bash
cd backend
pnpm install
```

#### 2. Create Environment Files (`.env`)

Both the frontend and backend require a `.env` file. Each folder contains a `.env.example` — create a copy named `.env` and fill in the values.

**Backend** — create `backend/.env`:
```env
PORT=3000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:YOUR_DB_PASSWORD@localhost:5432/ecash_db?schema=public"

# JWT Secret Configuration
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
```

**Frontend** — create `frontend/.env`:
```env
# ─── API ─────────────────────────────────────────────────────────────────────
# Android Emulator  → http://10.0.2.2:3000  (host machine's localhost)
# Physical Device   → http://192.168.x.x:3000  (your LAN IP)
# iOS Simulator     → http://localhost:3000
EXPO_PUBLIC_API_URL=http://10.0.2.2:3000/api
```

> ⚠️ Never commit `.env` to Git.

#### 3. Setup Android Local Properties (`local.properties`)

The path to your Android SDK is machine-specific and excluded from Git.

- **Option A: Automatic Setup (Recommended)**
  Launch **Android Studio**, click **Open**, and select the **`frontend/android`** directory. Android Studio will automatically detect your SDK and generate the correct `local.properties` file.

- **Option B: Manual Setup**
  Create `frontend/android/local.properties` with:
  ```properties
  sdk.dir=C\:\\Users\\<YourUsername>\\AppData\\Local\\Android\\Sdk
  ```

---

### 📱 Android Device Setup

#### 🖥️ Option 1: Android Emulator (via Android Studio)

1. Install [Android Studio](https://developer.android.com/studio).
2. Open **Tools → Device Manager**.
3. Click **Create Device** → select **Pixel 8** → select **API Level 35** → click **Finish**.
4. Click the ▶ play button to boot the emulator. Keep it running while building.

#### 🔌 Option 2: Physical Android Phone (USB Debugging)

1. **Settings → About Phone** → tap **Build Number** 7 times.
2. **Settings → Developer Options** → enable **USB Debugging**.
3. Connect via USB and tap **Allow** on the debugging prompt.
4. Verify with:
   ```bash
   adb devices
   ```

---

## 🛠 Android Build Configuration

This project uses a custom-tuned Gradle configuration to handle version compatibility across its native dependencies.

| Tool | Version |
|---|---|
| Android Gradle Plugin (AGP) | 8.11.0 |
| Kotlin | 2.1.20 |
| compileSdk | 36 |
| targetSdk | 35 |
| minSdk | 24 |
| NDK | 27.1.12297006 |
| Gradle Wrapper | 8.14.3 |
| Build Tools | 35.0.0 |

### Required Android Studio SDK Components

Install via **Android Studio → Tools → SDK Manager → SDK Tools**:

- **NDK (Side by side)** version `27.1.12297006`
- **Android SDK Build-Tools** `35.0.0`
- **CMake** `3.22.1`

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
│   └── schema.prisma
├── src/
│   ├── config/
│   ├── controllers/
│   ├── utils/
│   │   └── prisma.ts
│   ├── middlewares/
│   │   └── error.middleware.ts
│   ├── routes/
│   │   ├── index.ts
│   │   ├── health.route.ts
│   │   └── auth.route.ts
│   ├── app.ts
│   └── index.ts
├── .env
├── .env.example
├── Dockerfile
├── package.json
├── pnpm-lock.yaml
└── tsconfig.json
```

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [pnpm](https://pnpm.io/) (v10+)

### Setup & Running

**1. Install dependencies**
```bash
cd backend
pnpm install
```

**2. Create your `.env`** (see [Environment Files](#2-create-environment-files-env) above)

**3. Start with Docker**
```bash
docker-compose up --build
```

This starts:
- **PostgreSQL** on port `5432`
- **Backend API** on port `3000`

**4. Run database migrations**
```bash
cd backend
pnpm db:migrate
```

**5. Verify**
```
GET http://localhost:3000/api/health
```

### Useful Commands

```bash
docker-compose up               # Start containers
docker-compose up -d            # Start in background
docker-compose down             # Stop containers
docker-compose logs -f backend  # View backend logs
docker-compose up --build       # Rebuild after Dockerfile changes
pnpm db:migrate                 # Run migrations
pnpm prisma:studio              # Open Prisma Studio
```

---

## 📱 Frontend

### Tech Stack

- **Framework:** Expo SDK 54 (Bare Workflow / Pre-build)
- **Language:** TypeScript
- **Router:** Expo Router v6 (file-based)
- **Package Manager:** npm
- **Camera/Scanning:** react-native-vision-camera v5
- **Styling:** React Native Stylesheets with Dark/Light mode and custom Design Tokens

### Structure

```text
frontend/
├── src/
│   ├── app/               # Expo Router pages
│   │   ├── (tabs)/        # Main bottom tab navigation
│   │   │   ├── home/
│   │   │   ├── transaction/
│   │   │   ├── report/
│   │   │   └── profile/
│   │   ├── (auth)/        # Auth pages
│   │   ├── _layout.tsx
│   │   └── +not-found.tsx
│   ├── components/
│   ├── hooks/
│   └── constants/
├── assets/
├── android/               # Pre-built native Android directory
├── .env
├── .env.example
├── app.json
├── package.json
└── tsconfig.json
```

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS v20+)
- [Android Studio](https://developer.android.com/studio)
- NDK 27.1.12297006 (install via Android Studio SDK Manager)
- Android SDK Build-Tools 35.0.0

### Running the App

**1. Install dependencies**
```bash
cd frontend
npm install
```

**2. Create your `.env`** (see [Environment Files](#2-create-environment-files-env) above)

**3. Start the Expo Metro Bundler**
```bash
npx expo start
```

**4. Run on Android** (emulator must be running first)
```bash
npx expo run:android
```

> ⏱️ The first build takes 20–30 minutes as it compiles all native C++ modules. Subsequent builds are much faster.

### Running via Android Studio

1. Start Metro: `npx expo start`
2. Open Android Studio → **Open** → select `frontend/android`
3. Wait for Gradle sync to complete
4. Click the green ▶ **Run** button

### Connecting to the Backend

Set `EXPO_PUBLIC_API_URL` in `frontend/.env` based on your setup:

| Scenario | URL |
|---|---|
| Android Emulator | `http://10.0.2.2:3000/api` |
| Physical Device | `http://192.168.x.x:3000/api` (your LAN IP) |
| iOS Simulator | `http://localhost:3000/api` |

Find your LAN IP with `ipconfig` (Windows) or `ifconfig` (Mac/Linux).

---

## ⚠️ Troubleshooting

### Build fails with "Filename longer than 260 characters"

Your project path is too long for Windows. Clone the repo to a shorter path:
```
C:\Dev\ECashHub
```

### Build fails with "No matching variant" or AGP version errors

Clear the Gradle cache and rebuild:
```bash
cd frontend/android
./gradlew --stop
./gradlew clean --no-build-cache --no-configuration-cache --rerun-tasks
```

### Build fails with "KotlinTopLevelExtension interface/class conflict"

This is a Kotlin classloader conflict. Delete the local Gradle cache and rebuild:
```bash
cd frontend/android
Remove-Item -Recurse -Force .gradle   # Windows PowerShell
./gradlew --stop
```

### "Failed to download remote update"

1. Ensure phone and computer are on the same Wi-Fi.
2. Use tunnel mode: `npx expo start --tunnel`
3. Clear Metro cache: `npx expo start -c`

### Cleaning the Frontend

```bash
cd frontend
rm -rf node_modules
npm install
npx expo start -c
```

### Docker Reset

```bash
docker-compose down -v
docker-compose up --build
```