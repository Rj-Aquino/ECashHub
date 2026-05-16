# ECashHub 💸

ECashHub is a cross-platform mobile application built with [Expo](https://expo.dev) and [React Native](https://reactnative.dev/).

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (LTS)
- [pnpm](https://pnpm.io/) (v10+)
- [Expo Go](https://expo.dev/go) app on your Android/iOS device

### Setup
1. **Clone the repository**
2. **Install dependencies**
   ```bash
   pnpm install
   ```
3. **Start the development server**
   ```bash
   pnpm expo start --tunnel
   ```
   *Note: Using `--tunnel` is recommended to bypass local network/firewall issues on Android.*

---

## 🛠 Tech Stack
- **Framework:** Expo SDK 54 (Stable)
- **Router:** Expo Router v6 (File-based routing)
- **Package Manager:** pnpm
- **Styling:** React Native Stylesheets with Dark/Light mode support

---

## 📂 Project Structure
```text
src/
├── app/               # Expo Router pages
│   ├── (tabs)/        # Main tab navigation
│   ├── _layout.tsx    # Root layout & font loading
│   └── +not-found.tsx # 404 handler
├── components/        # Shared UI components
│   └── Themed.tsx     # Base components for theme support
├── hooks/             # Custom React hooks
│   └── use-color-scheme.ts
└── constants/         # Theme constants and global styles
```

---

## 🧑‍💻 Development Workflow

### Creating New Screens
Add a new `.tsx` file in `src/app/`. For tab screens, add them to `src/app/(tabs)/`.
```tsx
import { ThemedText, ThemedView } from '@/components/Themed';

export default function MyScreen() {
  return (
    <ThemedView>
      <ThemedText>Hello World</ThemedText>
    </ThemedView>
  );
}
```

### Using Absolute Imports
Use the `@/*` alias to import from the `src` directory:
`import { Component } from '@/components/Component';`

---

## ⚠️ Troubleshooting

### "Failed to download remote update"
If your Android device fails to connect to the computer:
1. Ensure both are on the same Wi-Fi.
2. Use the **Tunnel Mode**: `pnpm expo start --tunnel`.
3. Clear the Metro cache: `pnpm expo start -c`.
4. If you see a version mismatch error, ensure your project is set to **SDK 54** (the current stable version for Expo Go).

### Cleaning the Project
If dependencies or cache get corrupted:
```bash
# Clear pnpm store and node_modules
rm -rf node_modules
pnpm install

# Start expo with clean cache
pnpm expo start -c
```

---

## 📜 Scripts
- `pnpm start`: Start Expo server
- `pnpm android`: Start Expo and open on Android emulator
- `pnpm ios`: Start Expo and open on iOS simulator
- `pnpm lint`: Run linting checks
