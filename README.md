# Smart Task & Habit Tracker

Full-stack mobile app built with React Native (Expo) + Node.js + MongoDB.

## Project Structure

```
HabbitTracker_expoapp/
├── backend/          # Node.js + Express + TypeScript + MongoDB
│   ├── src/
│   │   ├── app.ts
│   │   ├── config/       # Database & email config
│   │   ├── controllers/  # Auth, habits, tasks, sync
│   │   ├── middleware/   # JWT auth, validation, error handler
│   │   ├── models/       # User, Habit, Task (Mongoose)
│   │   ├── routes/       # Auth, habits, tasks, sync
│   │   └── types/
│   ├── .env.example
│   └── package.json
└── app/              # React Native Expo + TypeScript
    ├── src/
    │   ├── api/          # HTTP client & endpoint wrappers
    │   ├── components/   # Button, FormInput, HabitCard, TaskCard, modals
    │   ├── hooks/        # useAuth, useHabits, useTasks, useSyncQueue, useNetworkStatus
    │   ├── navigation/   # AppNavigator (React Navigation)
    │   ├── screens/      # Login, Signup, VerifyEmail, Habits, Tasks, Profile
    │   ├── store/        # MMKV, sync queue, TanStack Query client
    │   └── types/
    ├── assets/
    ├── .env              # App environment variables (not committed)
    ├── app.json
    └── package.json
```

## Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native (Expo) + TypeScript |
| Navigation | React Navigation v6 |
| State / Data | TanStack Query v5 |
| Local Storage | react-native-mmkv |
| Backend | Node.js + Express + TypeScript |
| Database | MongoDB + Mongoose |
| Auth | JWT + Nodemailer email verification |

---

## Backend Setup

```bash
cd backend
npm install
cp .env.example .env   # fill in your values
npm run dev
```

The server runs on `http://localhost:3000` by default.

### Environment variables (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default `3000`) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Random secret (min 32 chars) |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `7d`) |
| `SMTP_HOST` | SMTP server (e.g. `smtp.gmail.com`) |
| `SMTP_PORT` | `587` for TLS |
| `SMTP_USER` | Sender email address |
| `SMTP_PASS` | App password (not your account password) |
| `EMAIL_FROM` | Display name + address, e.g. `HabitTracker <you@gmail.com>` |
| `CLIENT_URL` | Frontend URL used in CORS + email links |

---

## Mobile App Setup

### 1. Install dependencies

```bash
cd app
npm install
```

### 2. Configure the API URL

Create `app/.env` (not committed):

```env
EXPO_PUBLIC_API_URL=http://<your-local-ip>:3000/api
```

Replace `<your-local-ip>` with your machine's LAN IP — do **not** use `localhost`.
On a physical device or Android emulator, `localhost` resolves to the device itself, not your Mac.

Find your IP on macOS:

```bash
ipconfig getifaddr en0
```

### 3. Run on Android

#### Option A — Expo Go (fastest, no build required)

```bash
npx expo start
```

Scan the QR code in the Expo Go app. Both your device and Mac must be on the same Wi-Fi network.

> Note: native modules like `react-native-mmkv` do **not** work in Expo Go. Use Option B for full functionality.

#### Option B — Native debug build (recommended)

Requires Android Studio with a running emulator, or a physical device connected via USB with USB debugging enabled.

```bash
# First time: generates the android/ native project
npx expo prebuild --platform android

# Build and install on device/emulator
npx expo run:android
```

#### Option C — Release APK

```bash
cd android
./gradlew assembleRelease
```

Output: `android/app/build/outputs/apk/release/app-release.apk`

### 4. Run on iOS (macOS only)

```bash
npx expo run:ios
```

### 5. Run on Web

```bash
npx expo start --web
```

---

## API Endpoints

### Auth

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/signup` | Register with name, email, password |
| POST | `/api/auth/login` | Login — returns JWT |
| GET | `/api/auth/verify-email?token=` | Verify email token |
| POST | `/api/auth/resend-verification` | Resend verification email |
| GET | `/api/auth/me` | Get current user (auth required) |

### Tasks (auth required)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/tasks` | List all tasks |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| PATCH | `/api/tasks/:id/toggle` | Toggle completion |

### Habits (auth required)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/habits` | List all habits |
| POST | `/api/habits` | Create habit |
| PUT | `/api/habits/:id` | Update habit |
| DELETE | `/api/habits/:id` | Delete habit |
| PATCH | `/api/habits/:id/complete` | Toggle today's completion |

### Sync (auth required)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/sync` | Process offline action queue |

**Sync payload:**
```json
{
  "actions": [
    {
      "id": "unique-client-id",
      "type": "CREATE_TASK | UPDATE_TASK | DELETE_TASK | CREATE_HABIT | UPDATE_HABIT | DELETE_HABIT | COMPLETE_HABIT",
      "payload": {},
      "timestamp": 1700000000000
    }
  ]
}
```

---

## Key Design Decisions

### Offline-First Strategy
1. Every mutation checks `onlineManager.isOnline()` from TanStack Query
2. If offline — optimistic update applied locally + action enqueued in MMKV
3. On reconnect — `OnlineGate` detects the state change and flushes the sync queue
4. Sync endpoint processes actions in **timestamp order** to maintain causality
5. Failed syncs remain in the queue and retry on next flush

### Optimistic Updates
- All mutations (create/update/delete/toggle) apply changes to the React Query cache immediately
- On error — cache is rolled back to the previous snapshot
- On success — cache is reconciled with the server response (temp IDs replaced)

### Streak Calculation
- Streaks are recomputed server-side on every `COMPLETE_HABIT` call
- Algorithm: sorts unique completed dates, walks pairs checking for 1-day gaps
- `currentStreak` resets to 0 if last completion was before yesterday

### Auth Flow
1. Signup — creates unverified user, sends email with 32-byte hex token (valid 24 h)
2. Verify — marks `isVerified: true`, returns JWT
3. Login blocked for unverified accounts with an informative error
4. JWT stored in MMKV, sent as `Authorization: Bearer <token>` on every request
