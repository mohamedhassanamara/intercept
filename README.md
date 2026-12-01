# Intercept: ride the craving, keep the progress

An offline React Native app (Expo SDK 58, TypeScript) that helps people quit smoking by interrupting
the craving wave in real time and tracking progress without ever resetting to "Day 0".

> **Health disclaimer.** Intercept is a self-help support tool, not medical treatment. It does not
> diagnose anything or replace advice from a doctor, pharmacist or stop-smoking service. Health
> milestones are general population information from WHO and the NHS, linked in the app.

| Today | SOS: breathe | SOS: focus | Milestones | Log | Insights |
| --- | --- | --- | --- | --- | --- |
| ![Today](docs/screenshots/today.png) | ![Breathe](docs/screenshots/sos-breathe.png) | ![Focus](docs/screenshots/sos-focus.png) | ![Milestones](docs/screenshots/milestones.png) | ![Log](docs/screenshots/log.png) | ![Insights](docs/screenshots/insights.png) |

## Features

- **3-minute SOS session**: physiological-sigh breathing with haptics (0:00–1:00), a Stroop
  interference game with a color-independent numbers variant (1:00–2:15), and your own day-one
  voice note (2:15–3:00). A hold-to-ride anchor warns gently when released. Completion logs a
  resisted craving exactly once.
- **Never-reset dashboard**: live smoke-free timer, cigarettes avoided, money saved, an animated
  Harm-Reduction dial ("98.8% smoke-free") and "480 of 483 cravings resisted".
- **Non-punitive slip debrief**: cigarettes, trigger, missing countermeasure, and a plan for next
  time. Slips adjust a percentage; they never reset the timer.
- **Recovery milestones**: 20 minutes to 5 years, live countdowns, sourced detail cards, and
  milestone selfies taken with the front camera.
- **Money tracker**: savings-jar wishlist that fills cheapest-first.
- **Insights**: 7/30/90-day stacked trend and a 24-hour "when cravings hit" chart that suggests
  new danger windows. Hand-drawn SVG, no chart library.
- **Danger-window reminders**: local daily notifications 10 minutes before your usual smoking
  times; tapping one opens SOS.
- **Private by design**: no account, no server, no analytics. All data stays on the device.

## Architecture
```mermaid
flowchart TD
    subgraph UI["src/app — screens (Expo Router)"]
        Tabs["Today · Milestones · Log · Insights · Settings"]
        Modals["SOS · Slip debrief · Selfie camera · About"]
    end

    Store["src/store — Zustand store"]

    subgraph Domain["src/domain — pure TypeScript, unit-tested"]
        Calc["progress · milestones · analytics"]
        Games["stroop · number stroop · breathing"]
        Rules["validation · reminders · wishlist"]
    end

    subgraph Data["src/db — repository + migrations"]
        SQLite[("expo-sqlite")]
    end

    subgraph Services["src/services — native wrappers"]
        Haptics["expo-haptics"]
        Media["expo-file-system · expo-audio · expo-camera"]
        Notify["expo-notifications"]
    end

    Tabs --> Store
    Modals --> Store
    Tabs --> Domain
    Modals --> Domain
    Modals --> Services
    Store --> Data
    Store --> Media
    Data --> SQLite
    Store -.->|settings change| Notify
```
Layers and rules:

- `src/app/` screens (Expo Router, file-based) talk only to the Zustand store.
- `src/store/` owns app state and orchestrates the repository and services.
- `src/db/` is the only code that touches SQLite: versioned migrations via `PRAGMA user_version`.
- `src/services/` wraps native capabilities: haptics, audio files, camera files, notifications.
- `src/domain/` is pure TypeScript (no React, no native imports) and fully unit-tested.

## Tech stack and why

| Concern | Choice | Why (vs the Flutter equivalent) |
| --- | --- | --- |
| Framework | Expo SDK 58, React Native 0.88, React 19.3 | Managed native config (CNG) and cloud builds; like Flutter + flutter build, but iOS builds without a Mac |
| Navigation | Expo Router (file-based) | Typed routes and protected groups; replaces go_router's route table |
| State | Zustand | Selector-based subscriptions; closest to Riverpod's select |
| Storage | expo-sqlite | Raw SQL + migrations, like sqflite |
| Animation | Reanimated 4 | UI-thread animations, like AnimationController without JS jank |
| Audio / camera / files | expo-audio, expo-camera, expo-file-system | First-party modules with config plugins for permissions |
| Notifications | expo-notifications (local only) | Daily triggers on a dedicated Android channel |
| Charts | react-native-svg | Custom bar charts from pure bucketing functions |
| Tests | Jest (jest-expo) | Domain layer unit tests + manual device checklist |
| Delivery | EAS Build / Submit | APK, Play internal testing, TestFlight |

## Run it

Requirements: Node 24 LTS, Android Studio (emulator) or a phone, an Expo account.

    git clone https://github.com/mohamedhassanamara/intercept.git
    cd intercept
    npm install
    npm run android        # builds and installs the development build
    npx expo start         # afterwards: serve JavaScript with Fast Refresh

iPhone without a Mac: install Expo Go (SDK 58), run `npx expo start`, press `s`, scan the QR code.

## Tests

    npm test               # Jest unit tests for src/domain
    npm run typecheck      # TypeScript strict mode

A 19-step manual checklist (haptics, camera, microphone, notifications, accessibility) lives in
`docs/manual-test-checklist.md`.

## Design decisions

- **Never reset.** Slips are events with a cigarette count. Elapsed time always counts from the
  quit time; slips only change the smoke-free percentage and the resisted ratio.
- **Early-slip floor.** The smoke-free denominator is at least one day of smoking, so a single
  slip in the first hour does not read as 0%. Percentages round down, so a slip never shows 100%.
- **Wall-clock SOS timer.** The session computes elapsed time from a start timestamp, so it cannot
  drift when the JS thread is busy.
- **Relative media paths.** Voice notes and selfies are stored as paths relative to the documents
  folder, because the iOS container path can change after updates.
- **Responder limitation.** React Native's default touch system cannot reliably hold one control
  while tapping another, so the hold anchor rests during the game.
- **Sourced, careful claims.** Every milestone links to WHO or NHS and is worded as an average.

## Future work

- Wearable heart-rate integration to detect craving-related arousal and trigger SOS.
- Background geofencing for high-risk places.
- A global live "co-surfing" counter of people riding a craving right now (needs a backend).
- Optional accounts and encrypted cloud backup.
- Simultaneous hold-and-tap with react-native-gesture-handler.
- Cold-start handling for notification taps and Maestro end-to-end tests.

## Privacy

Intercept collects no data. Settings, logs, voice note and selfies stay in the app's private storage
on the device. See [docs/privacy-policy.md](docs/privacy-policy.md).

## Sources

- [WHO: Health benefits of smoking cessation](https://www.who.int/news-room/q-a-detail/health-benefits-of-smoking-cessation)
- [NHS Better Health: What could happen when you quit smoking](https://www.nhs.uk/better-health/quit-smoking/ready-to-quit-smoking/what-could-happen-when-you-quit-smoking/)
- [NHS Better Health: Understand your smoking triggers and cravings](https://www.nhs.uk/better-health/quit-smoking/staying-smoke-free/understand-your-smoking-triggers-and-cravings/)
- [Balban et al. (2023), Cell Reports Medicine: Brief structured respiration practices enhance mood and reduce physiological arousal](https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947/)

## License

MIT
