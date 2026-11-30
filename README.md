# First Shift

A mobile training app for people preparing for their first SOC analyst role. You work a queue of realistic (invented) security incidents, decide how to classify each one, and get scored feedback.

Built with Expo SDK 58, React Native and TypeScript.

## Run it

You need Node 20 or newer and the **Expo Go** app on your phone.

```bash
npm install
npx expo start
```

Scan the QR code in the terminal with the iPhone camera. Phone and laptop must be on the same
network. On university Wi-Fi that blocks device-to-device traffic, use `npx expo start --tunnel`.

## Checks

```bash
npm test            # unit tests (Jest)
npm run typecheck   # TypeScript
```

## Features

| Feature | Where | Notes |
|---|---|---|
| Authentication | `src/lib/auth.ts`, `src/app/sign-in.tsx` | Local accounts in the Keychain. Planned swap to Firebase Auth. |
| Incident queue and triage | `src/app/(tabs)/index.tsx`, `src/app/ticket/[id].tsx` | 7 incidents in 3 tiers. Classification, severity, action. |
| Unlocking | `src/lib/unlocks.ts`, `src/lib/progress.ts` | Tier 2 at 200 XP; tier 3 when all earlier incidents are done with 350+ XP between them. Only first attempts count. |
| Scoring and ranks | `src/lib/scoring.ts`, `src/lib/ranks.ts` | Pure functions with unit tests. |
| Local storage | `src/context/ProgressContext.tsx` | Progress per account in AsyncStorage. |
| API integration | `src/lib/kev.ts`, `src/app/(tabs)/intel.tsx` | CISA Known Exploited Vulnerabilities feed, cached for offline. |
| Camera | `src/app/(tabs)/scan.tsx`, `src/lib/urlCheck.ts` | QR phishing check. Links are analysed, never opened. |

## Project layout

```
src/app          screens (file-based routing with Expo Router)
src/components   shared UI
src/context      sign-in state and progress state
src/data         the training incidents
src/lib          logic with no UI: auth, scoring, ranks, feed, URL checks
src/__tests__    unit tests
```

## Adding an incident

Copy an object in `src/data/tickets.ts`, change the `id`, and fill in the evidence and answer key.
Keep everything fictional: use `.example` domains and the documentation IP ranges
(192.0.2.x, 198.51.100.x, 203.0.113.x).
