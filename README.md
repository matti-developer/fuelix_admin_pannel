# Fuelix Admin Dashboard

The dashboard reads and updates the same Firebase project used by the Flutter
application. It contains no demo dataset or UI fallback records.

## Backend mapping

- Firestore `users` — user counts and anti-fraud review
- Firestore `price_submissions` — moderation queue
- Firestore `sos_alerts` — SOS dispatch
- Firestore `rewards` and `redemptions` — reward operations
- Firestore `admin_profiles` — admin identity and password hash
- Firestore `workspace_settings/default` — dashboard settings
- Realtime Database `stations` — station management

## Local configuration

Copy `.env.example` to `.env.local`. Firebase Admin must receive credentials
through one of Google's Application Default Credential mechanisms or through
`FIREBASE_SERVICE_ACCOUNT_JSON`.

`ADMIN_EMAIL` and `ADMIN_PASSWORD` are local-development bootstrap credentials.
In production, authentication uses the password hash in `admin_profiles`.

```bash
npm install
npm run dev
```

## Verification

```bash
npx tsc --noEmit
npm run lint
npm run build
```
