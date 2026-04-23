# Health Compass

A private, local-first mental-wellness mobile app that helps users track mood, stress, energy, and sleep, practice evidence-based CBT skills, and talk to an AI coach powered by Claude. Built in React Native with Expo so the same codebase runs on iOS, Android, and the web.

Senior Capstone Project — California State University, Fullerton.

## Features

- **Daily check-ins** capturing mood, primary feeling, intensity, stress, energy, sleep quality, sleep hours, steps, water intake, context tags, and free-text notes
- **Dashboard** with day streak, weekly summary (this week vs. last week), metric-toggleable trend chart (stress / energy / sleep), top feelings, stress filter, and editable check-in list
- **AI Week in Review** — Claude-generated three-bullet summary (pattern, reflection, small suggestion) from the past two weeks of data, cached locally
- **Journal** with Claude-powered reflective prompts — one tap to get a short, warm question to write against
- **AI Coach** — a supportive, non-clinical conversation partner using Claude Opus 4.7, with persistent chat history and a "New chat" reset
- **Client-side crisis detection** — regex-based safety net that surfaces a red banner linking to crisis resources, independent of the AI's reply
- **CBT Practices** — Box Breathing, 5-4-3-2-1 Grounding, Thought Record, and a Cognitive Distortions reference
- **Support tab** with one-tap access to 988 Suicide & Crisis Lifeline, 911, Crisis Text Line, and SAMHSA
- **Daily reminder notifications** at a user-chosen time (native only, with a web info banner)
- **Data export** — CSV of check-ins, JSON bundle of everything (check-ins, journal, coach history)
- **Local-only privacy** by design — nothing leaves the device except coach messages sent to the Claude API
- **Light and dark themes** with a per-device preference
- **Onboarding walkthrough** for first-time users, replayable from Profile

## Tech stack

- **React Native 0.83** + **Expo SDK 55** + **React 19**
- **React Navigation v7** (native-stack + bottom-tabs)
- **AsyncStorage** for all persistence (maps to `localStorage` on web)
- **Anthropic Claude API** — model `claude-opus-4-7`, called directly via `fetch`
- **expo-notifications** for scheduled reminders
- **react-native-chart-kit** for trend visualization
- **@react-native-community/slider** for check-in inputs

## Getting started

### 1. Clone and install

```bash
git clone https://github.com/SoundlessRookie/health-compass.git
cd health-compass
npm install
```

### 2. Configure your Anthropic API key

Create a `.env` file in the project root:

```
EXPO_PUBLIC_ANTHROPIC_API_KEY=sk-ant-your-key-here
```

Without this key the app still runs — check-ins, journal, practices, reminders, and the dashboard all work. The AI-powered features (Coach, journal prompts, Week in Review) will show a friendly "missing key" message until you add one.

### 3. Run

```bash
npx expo start
```

Then press `w` for web, `i` for iOS simulator, or `a` for Android.

## Project structure

```
health-compass/
├── App.js                      # Entry point; boots theme before loading screens
├── navigation/
│   └── AppNavigator.js         # Stack (Login, Onboarding, Main, modals) + bottom tabs
├── screens/                    # One file per screen
│   ├── LoginScreen.js
│   ├── OnboardingScreen.js
│   ├── DashboardScreen.js
│   ├── CheckInScreen.js
│   ├── JournalScreen.js
│   ├── CoachScreen.js
│   ├── PracticesScreen.js
│   ├── CrisisSupportScreen.js
│   ├── ProfileScreen.js
│   └── practices/
│       ├── BreathingScreen.js
│       ├── GroundingScreen.js
│       ├── ThoughtRecordScreen.js
│       └── CognitiveDistortionsScreen.js
├── storage/
│   └── storage.js              # All AsyncStorage reads and writes
├── services/
│   ├── coach.js                # All Claude API calls
│   ├── safety.js               # Crisis keyword detection
│   └── reminders.js            # expo-notifications scheduling
├── theme/
│   └── tokens.js               # Light + dark palette, spacing, type scale
└── components/ui/              # Shared UI primitives
    ├── Button.js
    ├── Card.js
    ├── EmptyState.js
    ├── Pill.js
    ├── SegmentedControl.js
    ├── Section.js
    └── StatTile.js
```

## Architecture

Screens never touch storage or the network directly. They route every operation through one of two layers:

- **`storage/storage.js`** — the only place AsyncStorage is read or written. Every per-user key is suffixed with the signed-in username (`@entries_<name>`, `@journal_<name>`, `@coach_<name>`, `@profile_<name>`, `@week_review_<name>`, `@onboarded_<name>`) so a single device can host multiple isolated accounts. Device-wide preferences (`@theme_scheme`, `@reminder_settings`) are unscoped.
- **`services/*`** — every external call. `coach.js` is the only file that speaks to the Claude API; `safety.js` runs the local crisis regex; `reminders.js` wraps `expo-notifications`.

This separation means each screen stays focused on UI and local state, and every integration point has exactly one owner.

## Privacy and safety

- **Local-first.** All user data is stored on the device. There is no backend, no analytics, and no telemetry. The only outbound network request is to `api.anthropic.com` when the user actively interacts with an AI feature.
- **User-controlled data.** Profile → "Export everything (JSON)" produces a portable bundle; "Delete all my data" wipes check-ins, journal, coach history, and profile in one tap.
- **Independent crisis detection.** Before any coach message is sent to Claude, `services/safety.js` runs a set of regex patterns for self-harm, suicide, or crisis language. A match immediately surfaces a red banner with a one-tap link to the Support tab — whether or not the AI replies appropriately.
- **Non-negotiable AI safety rules.** The coach system prompt forbids diagnosis, prescribing, and clinical claims, and instructs the model to redirect to crisis resources immediately on any danger cue.

## Functional requirements implemented

| # | Requirement | Location |
|---|---|---|
| 1 | Energy and sleep quality in daily check-in | `storage/storage.js` → `ensureEntryShape()` |
| 2 | Manual physical-metric entry (sleep hours, steps, water) | `storage/storage.js` → `ensureEntryShape()` |
| 3 | AI-powered wellness coaching | `services/coach.js` → `sendToCoach()` |
| 4 | Crisis resources and safety net | `screens/CrisisSupportScreen.js` + `services/safety.js` → `isCrisisMessage()` |
| 5 | Reflective journaling with AI prompts | `screens/JournalScreen.js` + `services/coach.js` → `generateJournalPrompt()` |
| 6 | Weekly AI insights | `services/coach.js` → `generateWeekReview()` |
| 7 | Data export | `screens/ProfileScreen.js` → `handleExportCsv()`, `handleExportJson()` |
| 8 | Daily reminder notifications | `services/reminders.js` → `scheduleDailyReminder()` |
| 9 | Local-only persistence | `storage/storage.js` (all operations) |
| 10 | Onboarding walkthrough | `screens/OnboardingScreen.js`, gated by `hasCompletedOnboarding()` |
| 11 | Light and dark themes | `theme/tokens.js` → `applyColorScheme()` |

## Known limitations

- **API key in the client bundle.** For this dev build the Anthropic key is inlined at build time via `EXPO_PUBLIC_ANTHROPIC_API_KEY`. A production release would proxy requests through a small backend instead. Documented in `services/coach.js`.
- **Dark mode requires a reload** because `StyleSheet.create` captures color values at module load. Toggling the preference persists it and triggers a bundle reload so every screen re-runs its style sheet with the new palette.
- **Reminders are native-only.** The web target shows an info banner explaining that scheduled local notifications require iOS or Android.
- **Crisis keyword detection is English-only.** Regex patterns live in `services/safety.js` and could be extended.
- **No unit tests yet.** Manual testing only. Storage helpers, date-window math, and the crisis regex are the highest-value targets for future test coverage.

## Future work

- Server-side proxy for the Claude API key
- Passcode lock on the Journal tab
- Wearable integration (HealthKit / Google Fit) for automatic step and sleep data
- iOS / Android native builds for the app stores
- Multilingual crisis detection
- Jest test suite for storage, date-window, and safety modules

## License

Academic project. All rights reserved by the author.
