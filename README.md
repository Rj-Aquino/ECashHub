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
# Android Emulator  → http://10.0.2.2:3000/api  (routes to host machine localhost)
# Physical Device (USB + adb reverse) → http://localhost:3000/api
# Physical Device (same WiFi) → http://<your-LAN-IP>:3000/api
# iOS Simulator     → http://localhost:3000/api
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
  Replace `<YourUsername>` with your actual Windows username. Note the double backslashes — required by the properties format.

---

### 🖥️ Environment Variables (Windows)

Before building, make sure these system environment variables are set. Search **"Edit the system environment variables"** → **Environment Variables** → **System Variables**.

#### JAVA_HOME

Android Studio ships with its own JDK. Use that to avoid version conflicts.

```
Variable name:  JAVA_HOME
Variable value: C:\Program Files\Android\Android Studio\jbr
```

Then add to **Path**:
```
C:\Program Files\Android\Android Studio\jbr\bin
```

Verify in a new terminal:
```bash
java -version
```

#### ANDROID_HOME

```
Variable name:  ANDROID_HOME
Variable value: C:\Users\<YourUsername>\AppData\Local\Android\Sdk
```

Verify in a new terminal:
```bash
echo %ANDROID_HOME%
```

> ⚠️ Always open a **new terminal** after saving environment variables — existing terminals won't pick up the changes.

---

### 📱 Android Device Setup

#### 🖥️ Option 1: Android Emulator (via Android Studio)

1. Install [Android Studio](https://developer.android.com/studio).
2. Open **Tools → Device Manager**.
3. Click **Create Device** → select **Pixel 8** → select **API Level 35** → click **Finish**.
4. Click the ▶ play button to boot the emulator. Keep it running while building.
5. Use this in `frontend/.env`:
   ```env
   EXPO_PUBLIC_API_URL=http://10.0.2.2:3000/api
   ```

#### 🔌 Option 2: Physical Android Phone (USB — Recommended)

1. **Settings → About Phone** → tap **Build Number** 7 times to unlock Developer Options.
2. **Settings → Developer Options** → enable **USB Debugging**.
3. Connect via USB and tap **Allow** on the debugging prompt.
4. Verify device is detected:
   ```bash
   adb devices
   ```
5. Forward the backend port through USB so the phone can reach your local backend:
   ```bash
   adb reverse tcp:3000 tcp:3000
   ```
6. Set `frontend/.env` to use localhost (works because of the USB tunnel):
   ```env
   EXPO_PUBLIC_API_URL=http://localhost:3000/api
   ```

> 💡 `adb reverse` must be re-run each time you reconnect the USB cable. The phone does not need to be on the same WiFi — the API call travels through the USB cable directly.

#### 📶 Option 3: Physical Android Phone (WiFi)

1. Make sure your phone and PC are on the **same WiFi network**.
2. Find your PC's WiFi IP:
   ```bash
   ipconfig
   ```
   Look for **Wireless LAN adapter Wi-Fi → IPv4 Address** (e.g. `192.168.1.x`). Do not use virtual adapter IPs like `172.x.x.x`.
3. Set `frontend/.env`:
   ```env
   EXPO_PUBLIC_API_URL=http://192.168.x.x:3000/api
   ```
4. Allow port 3000 through Windows Firewall (run PowerShell as Administrator):
   ```powershell
   netsh advfirewall firewall add rule name="ECashHub API" dir=in action=allow protocol=TCP localport=3000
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
- **Camera/Scanning:** expo-camera + @react-native-ml-kit/text-recognition
- **Styling:** React Native Stylesheets with Dark/Light mode and custom Design Tokens

### Structure

```text
frontend/
├── src/
│   ├── app/               # Expo Router pages
│   │   ├── (tabs)/        # Main bottom tab navigation
│   │   │   ├── home/
│   │   │   ├── transaction/
│   │   │   ├── scanner/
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
- NDK `27.1.12297006` (install via Android Studio SDK Manager)
- Android SDK Build-Tools `35.0.0`
- `JAVA_HOME` and `ANDROID_HOME` set (see [Environment Variables](#️-environment-variables-windows))

### First-Time Setup (One-Time Build)

This project uses native modules (`expo-camera`, `@react-native-ml-kit/text-recognition`) that require a native build. You cannot use Expo Go — you must build the dev client once.

**1. Install dependencies**
```bash
cd frontend
npm install
```

**2. Create your `.env`** (see [Environment Files](#2-create-environment-files-env) above)

**3. Connect your device or start an emulator**

**4. Build and install the dev client (first time only)**
```bash
npx expo run:android
```

> ⏱️ The first build takes 20–30 minutes as it compiles all native C++ modules. Subsequent builds are much faster. Once the APK is installed, you never need to run this again unless you add new native modules.

### Daily Development (After First Build)

```bash
npx expo start
```

If your phone and PC are on different networks:
```bash
npx expo start --tunnel
```

### Connecting to the Backend

| Scenario | `.env` value | Extra step |
|---|---|---|
| Android Emulator | `http://10.0.2.2:3000/api` | None |
| Physical Device via USB | `http://localhost:3000/api` | Run `adb reverse tcp:3000 tcp:3000` |
| Physical Device via WiFi | `http://<your-LAN-IP>:3000/api` | Allow port 3000 in Windows Firewall |
| iOS Simulator | `http://localhost:3000/api` | None |

### When to Re-run `npx expo run:android`

Only re-run the full native build when you:
- Install a new native module (e.g. `npx expo install some-native-lib`)
- Change `app.json` plugins or Android permissions
- Upgrade the Expo SDK version

For all other changes (TypeScript, components, hooks, styles, screens), `npx expo start` is sufficient.

---

## ⚠️ Troubleshooting

### Build fails with "Filename longer than 260 characters"

Your project path is too long for Windows. Clone the repo to a shorter path:
```
C:\Dev\ECashHub
```

### Build fails with "-classpath requires class path specification"

`JAVA_HOME` is not set or points to the wrong location. Set it to Android Studio's bundled JDK:
```
JAVA_HOME = C:\Program Files\Android\Android Studio\jbr
```
See [Environment Variables](#️-environment-variables-windows) for full setup steps.

### Build fails with "SDK location not found"

`ANDROID_HOME` is not set, or `local.properties` is missing. Fix both:

1. Set `ANDROID_HOME` environment variable (see [Environment Variables](#️-environment-variables-windows))
2. Create `frontend/android/local.properties`:
   ```properties
   sdk.dir=C\:\\Users\\<YourUsername>\\AppData\\Local\\Android\\Sdk
   ```

### "Cannot find native module 'ExpoCamera'"

You are running the app in Expo Go instead of the dev client. Run the native build first:
```bash
npx expo run:android
```
Then open the app through the installed dev client, not by scanning with Expo Go.

### Phone cannot reach the backend API

Try these in order:

1. **USB tunnel (most reliable):**
   ```bash
   adb reverse tcp:3000 tcp:3000
   ```
   Set `EXPO_PUBLIC_API_URL=http://localhost:3000/api`

2. **Windows Firewall blocking port 3000** (run PowerShell as Administrator):
   ```powershell
   netsh advfirewall firewall add rule name="ECashHub API" dir=in action=allow protocol=TCP localport=3000
   ```

3. **Wrong IP address** — run `ipconfig` and look for **Wireless LAN adapter Wi-Fi → IPv4 Address**. Ignore `172.x.x.x` virtual adapter IPs.

4. **Backend not bound to all interfaces** — your `server.ts` must call:
   ```typescript
   app.listen(3000, '0.0.0.0', () => { ... })
   ```

### "Failed to download remote update" / Metro connection issues

1. Ensure phone and computer are on the same Wi-Fi.
2. Use tunnel mode: `npx expo start --tunnel`
3. Clear Metro cache: `npx expo start -c`

### Build fails with "No matching variant" or AGP version errors

Clear the Gradle cache and rebuild:
```bash
cd frontend/android
./gradlew --stop
./gradlew clean --no-build-cache --no-configuration-cache --rerun-tasks
```

### Build fails with "KotlinTopLevelExtension interface/class conflict"

Delete the local Gradle cache and rebuild:
```bash
cd frontend/android
Remove-Item -Recurse -Force .gradle   # Windows PowerShell
./gradlew --stop
```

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