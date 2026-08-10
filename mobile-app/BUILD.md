# Building the mobile app

The app targets **Expo SDK 54**. `eas.json` defines three build profiles; this file covers what you need to do before the first build and why each step exists.

## Before the first build

These steps need your Expo credentials, so they are yours to run — they are not scaffolded.

**1. Install the EAS CLI and sign in.**

```bash
npm install -g eas-cli
eas login
```

**2. Link the project.**

```bash
cd mobile-app
eas init
```

This writes `extra.eas.projectId` into `app.json` and sets `owner` to your Expo account. Both are currently absent, and EAS Build cannot run without them. Commit the resulting `app.json` change.

**3. Install `expo-dev-client` if you want the `development` profile.**

```bash
npx expo install expo-dev-client -- --legacy-peer-deps
```

The `development` profile sets `developmentClient: true`, which produces a build that connects to a local Metro server. That build requires the `expo-dev-client` package, which is not currently a dependency. The `staging` and `production` profiles do not need it.

Note the `--legacy-peer-deps`: this repo has a pre-existing `react` 19.1.0 / `react-dom` 19.2.8 peer conflict, so every install here needs that flag or npm fails with ERESOLVE.

**4. Set the Supabase anon key as an EAS secret.**

```bash
eas env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --scope project --visibility secret
```

This one matters. `.env.local` is gitignored, so EAS Build never sees it — a build without this set produces an app that crashes on launch with `supabaseUrl is required` or fails every auth call. The Supabase URL is not secret and is committed directly in `eas.json`'s `env` blocks; the anon key is not, which is why it goes through `eas env` instead.

Only variables prefixed `EXPO_PUBLIC_` reach client code. The `VITE_`-prefixed entries in `.env.local` belong to the web app and are invisible to Expo.

## The profiles

| Profile | Output | Distribution | Use for |
|---|---|---|---|
| `development` | Android APK | internal | Day-to-day development against a local Metro server. Needs `expo-dev-client`. |
| `staging` | Android APK | internal | Sharing a standalone build with testers. Runs without Metro. |
| `production` | Android App Bundle (`.aab`) | store | Play Store submission. `autoIncrement` bumps the version code each build. |

All three profiles are Android-only. iOS was removed deliberately: it needs an Apple Developer account that is not configured, so an iOS job fails at credential setup rather than producing anything useful. Add it back when that account exists.

## Workflows

`.eas/workflows/` holds one manually-triggered workflow per profile:

| File | Runs |
|---|---|
| `build-development.yml` | `development` profile, Android |
| `build-staging.yml` | `staging` profile, Android |
| `build-production.yml` | `production` profile, Android |

Run one with:

```bash
eas workflow:run .eas/workflows/build-staging.yml
```

Each is `workflow_dispatch` only — nothing builds automatically on push. Add an `on: push:` trigger to a file if you want that, bearing in mind every trigger consumes build quota.

`appVersionSource` is `remote`, so EAS owns the build number rather than `app.json`. Bump `version` in `app.json` for user-facing releases; leave the build number alone.

## Running a build

```bash
cd mobile-app
eas build --profile staging --platform android
```

Builds run on Expo's infrastructure, take roughly 10–20 minutes, and consume your EAS quota. The CLI prints a URL to download the artifact.

For iOS you will additionally need an Apple Developer account; `eas build --platform ios` walks through credential setup on first run.

## Building locally instead

If you would rather not use EAS cloud builds:

```bash
cd mobile-app
npx expo run:android
```

This generates the native `android/` directory and builds on your machine. It needs the Android SDK and a JDK installed, and it is what you want for testing the native config plugins declared in `app.json` — camera, notifications, local authentication, and file system. Those modules do not exist in Expo Go, so Expo Go can only ever run a subset of this app.

The app icon is also a native artifact: changes to `assets/android-icon-foreground.png` only appear after a native build, never through a Metro reload.

## Notes on this branch

This branch (`mobile-application`) carries only the mobile app plus the shared `supabase/` migrations and `docs/`. The web app lives on `fitness-web-application`. The two branches are intentionally divergent and cannot be merged into one another — any change to the shared Supabase schema has to be applied to both.
