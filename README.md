# ECashHub 💸

ECashHub is a smart profit tracking system for sari-sari store GCash transactions. It consists of a cross-platform mobile frontend built with Expo and React Native, and a Node.js + Express backend with PostgreSQL.

---

## 🚀 Sharing & GitHub Onboarding Guide

If you are cloning this repository to run it on your local machine, follow these instructions to get everything set up smoothly.

### ⚠️ IMPORTANT: Clone Directory Restriction
Because the project's native tooling and configuration are pre-configured to look for absolute paths in specific developer environments:
> [!IMPORTANT]
> **You MUST clone this repository into the `C:/dev/` directory.**
> Ensure your local repository path is precisely:
> ```text
> C:\dev\ECashHub
> ```
> Cloning it into any other folder or drive may cause build issues or configuration mismatch.

---

### 🛡️ Understanding `.gitignore` & Restoring Missing Files
To maintain security and prevent bloating, certain files and directories are ignored and **not** committed to Git. Follow the steps below to restore them on your machine:

#### 1. Restore Dependencies (`node_modules`)
Run `pnpm install` in both the `backend/` and `frontend/` folders:
```bash
# In the backend directory
cd backend
pnpm install

# In the frontend directory
cd frontend
pnpm install
```

#### 2. Create Backend Environment Configuration (`.env`)
The database connection string and JWT secret are excluded from Git. 
1. Navigate to the `backend/` folder.
2. Copy the template file:
   ```bash
   cp .env.example .env
   ```
   *(or duplicate it manually as `.env`)*
3. Open the newly created `.env` file and customize the variables (especially your database password if running locally outside Docker).

#### 3. Setup Android Local Properties (`local.properties`)
The path to your Android SDK is machine-specific and is excluded from Git. You must restore it so Gradle can compile the app:
* **Option A: The Automatic Setup (Recommended)**
  Simply launch **Android Studio**, click **Open**, and select the **`frontend/android`** directory. Android Studio will automatically locate your Android SDK installation and generate the correct `local.properties` file!
* **Option B: Manual Setup**
  Create a file at `frontend/android/local.properties` and add the following line, replacing `<YourUsername>` with your Windows account name:
  ```properties
  sdk.dir=C\:\\Users\\<YourUsername>\\AppData\\Local\\Android\\Sdk
  ```

---

### 📱 Android Device Setup (Emulator or Physical)
To run and test the frontend application, you must have either an Android Emulator or a physical device with USB Debugging enabled.

#### 🖥️ Option 1: Set Up an Android Emulator (via Android Studio)
1. **Install Android Studio**: Download and install [Android Studio](https://developer.android.com/studio).
2. **Open Device Manager**: 
   - Launch Android Studio.
   - On the welcome screen or in the top menu bar, open **Virtual Device Manager** (or click the phone icon).
3. **Create a Virtual Device**:
   - Click **Create Device**.
   - Choose a phone definition (e.g., **Pixel 8** or **Pixel 7**) and click **Next**.
   - Select a system image (e.g., **API Level 34** or **35**, system image `UpsideDownCake` or `VanillaIceCream`) and download it if needed by clicking the download icon.
   - Click **Next**, keep the default settings, and click **Finish**.
4. **Launch the Emulator**: Click the green "Play" (triangle) button next to your virtual device in the Device Manager to boot up the emulator. Keep it running while starting the app!

#### 🔌 Option 2: Set Up a Physical Android Phone (USB Debugging)
1. **Enable Developer Options on your Phone**:
   - Open your Android phone's **Settings**.
   - Go to **About Phone** (or **System -> About Phone**).
   - Scroll down to **Build number** and tap it **7 times** until you see a prompt saying *"You are now a developer!"*.
2. **Enable USB Debugging**:
   - Go back to **Settings -> System -> Developer Options**.
   - Scroll down to find **USB debugging** and toggle it **ON**.
3. **Connect Your Phone**:
   - Connect your phone to your computer using a high-quality USB cable.
   - A prompt will appear on your phone asking to *Allow USB debugging*. Tick **"Always allow from this computer"** and tap **Allow**.
4. **Verify the Connection**:
   - Open a terminal on your computer and run:
     ```bash
     adb devices
     ```
   - You should see your device listed as `device` (e.g., `YS8294829384 device`).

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

Refer to the [ECashHub Environment Documentation](https://docs.google.com/document/d/1ef5p_2HHjrDSOdjd3IoGtiDPk9tGZiXdqpFe1XSQeN8/edit?tab=t.kqkumfgwszy0) for the exact keys and settings.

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

---

## 📱 Frontend

### Tech Stack
- **Framework:** Expo SDK 54 (Bare Workflow / Pre-build)
- **Language:** TypeScript
- **Router:** Expo Router v6 (file-based)
- **Package Manager:** pnpm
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
│   │   ├── (auth)/        # Auth pages (login, setup, change password)
│   │   ├── _layout.tsx    # Root layout & font loading
│   │   └── +not-found.tsx # 404 handler
│   ├── components/        # Reusable UI components (BaseModal, AuthButton, etc.)
│   ├── hooks/             # Custom React hooks
│   └── constants/         # Theme constants and design tokens (tokens.ts)
├── assets/
├── android/               # Pre-built native Android directory
├── app.json
├── package.json
├── pnpm-lock.yaml
└── tsconfig.json
```

### Prerequisites
- [Node.js](https://nodejs.org/) (LTS)
- [pnpm](https://pnpm.io/) (v10+)
- [Android Studio](https://developer.android.com/studio) (for emulator and native builds)

---

## 🛠 Running & Building with Android Studio

We have integrated custom build system optimizations so the application compiles quickly, offline, and without remote package download issues!

### 🏗️ Pre-configured Build Optimizations

1. **Worklets C++ Prefab Patch**:
   Resolved native C++ search path errors inside `react-native-vision-camera-worklets` by redirecting Gradle to Software Mansion's correct header location (`<worklets/Public/AsyncQueue.h>`).
2. **Offline Annotation Skipping**:
   Created custom Gradle task touch hooks in `frontend/android/build.gradle`. It automatically touches the mock annotation `typedefs.txt` outputs across all internal projects, bypassing the slow and network-requiring dependency downloads for `extractDebugAnnotations`, `extractReleaseAnnotations`, and `lint`.
3. **Automated Offline Sync Enforcer**:
   Added a programmatic override to `settings.gradle`:
   ```groovy
   startParameter.offline = true
   startParameter.excludedTaskNames.addAll(["extractDebugAnnotations", "extractReleaseAnnotations", "lint"])
   ```
   This guarantees that **all** build tools (Gradle Wrapper CLI, Expo Dev CLI, or Android Studio Gradle Sync) run instantly offline with maximum performance!

### 🖥️ How to Run via Android Studio

Follow these steps to build, run, and debug the mobile app inside Android Studio:

**1. Start the Metro Development Server**
Start the JS bundler in your terminal from the `frontend/` directory:
```bash
cd frontend
pnpm start
```

**2. Open the Project in Android Studio**
- Launch Android Studio.
- Click **Open** or **Import Project**.
- Browse to the project folder and select the **`frontend/android`** subdirectory (do not open the root directory).
- Allow Android Studio to complete the initial **Gradle Sync** (which runs in optimized offline mode).

**3. Run the App**
- Connect a physical Android device (with USB debugging enabled) or start a Virtual Device (Emulator).
- Ensure the configuration dropdown next to the green play button in the top toolbar is set to **`app`**.
- Click the **Run** button (green arrow 🟢) or **Debug** button.
- Android Studio compiles the APK in offline mode, installs it onto your device, and launches the app!
- The app will automatically connect to the running Metro bundler server to fetch scripts.

---

## 📱 Terminal Running & Scripts

You can also run the application entirely from the command line:

```bash
# Install dependencies
cd frontend
pnpm install

# Start the Expo Metro Bundler
pnpm start

# Run the app directly on the connected Android emulator/device
pnpm android

# Run the app directly on the connected iOS simulator
pnpm ios

# Run lint checks
pnpm lint
```

### Connecting to the Backend
When running outside Docker or accessing the backend locally:
- **Windows**: run `ipconfig` → look for **IPv4 Address** (e.g. `192.168.x.x`)
- **Mac/Linux**: run `ifconfig` or `ip addr`

Update your frontend API configurations to point to your computer's local IP:
```
http://192.168.x.x:3000/api/...
```

---

## ⚠️ Troubleshooting

### "Failed to download remote update"
1. Ensure your phone and computer are on the same Wi-Fi network.
2. If network routing is restricted, use tunnel mode: `pnpm start --tunnel`.
3. Clear Metro cache and restart: `pnpm start -c`.

### Cleaning the Frontend
If you hit Metro package mapping errors, perform a clean wipe:
```bash
cd frontend
rm -rf node_modules
pnpm install
pnpm start -c
```

### Docker Reset
If the PostgreSQL or Express container runs into database/volume state issues:
```bash
# Stop and remove all volumes
docker-compose down -v

# Rebuild and restart the container stack
docker-compose up --build
```