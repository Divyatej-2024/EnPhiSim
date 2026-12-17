# EnPhiSim

EnPhiSim is a defensive phishing-awareness education project. The current portfolio application provides **39 fictional decision-making lessons across six modules**, individual progress tracking, feedback, and optional Supabase cloud persistence. It runs independently of the original MongoDB/Express/ML services.

## Run the practice application

Requirements: Node.js 22.12+ and npm.

```sh
cd frontend
npm ci
npm start
```

The maintained frontend uses React 19, React Router 7, Vite and Vitest. npm is the sole package manager; `npm ci` uses the pinned lockfile. The original CRA-specific lockfile and entrypoint remain available in Git history. The build accepts the three old `REACT_APP_` public configuration names as a compatibility fallback, but no other legacy variables are exposed.

By default the site saves results in this browser. It does **not** enroll research participants, send email, collect credentials, open suspicious links, or claim to run AI inference. Lesson content consists of defensive descriptions and multiple-choice responses. The dashboard reflects each lesson's most recent answer.

## Supabase configuration

Use a dedicated Supabase project; do not reuse a production or research database without reviewing its existing authorization policies. The browser uses only the public publishable key and authenticated RLS. Never expose a service-role or secret key.

1. Apply the versioned migration in `supabase/migrations/` to the chosen project via the Supabase SQL Editor or a linked Supabase CLI. Inspect existing tables first. This migration creates only `public.enphisim_training_progress`, scoped by authenticated user, course version and lesson. It stores a selected answer index and a generated correctness boolean.
2. Enable anonymous sign-ins under Authentication → Sign In / Providers. Anonymous Auth accounts still use the authenticated database role, so review other table policies before enabling this setting in a shared project. Anonymous users are browser-bound and cannot resume if cookies/site data are cleared; this demo does not link email addresses.
3. Copy `frontend/.env.example` to `frontend/.env.local`. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` using the dashboard's API URL and **sb_publishable_** key. Local development and build require no keys in local-only mode.
4. Restart the development server. Click **Connect Supabase** in the practice application to create/resume an anonymous learner; answer a lesson and refresh. Reconnect in the same browser to confirm the saved answer.
5. Verify row isolation with two test users and review Supabase Security Advisor. Limit access while testing; configure Cloudflare Turnstile bot protection in Supabase Auth and set its public site key as `VITE_TURNSTILE_SITE_KEY` before allowing public anonymous registrations. The frontend requests a challenge on connection and submits the resulting token to Supabase; keep the Turnstile secret only in Supabase. Establish retention and cleanup procedures.

Local and cloud practice are intentionally separate; local answers are not uploaded automatically. Reset clears practice records for the selected storage mode, not the auth identity. The hosting/authentication providers may process technical data; do not represent this as completely anonymous research collection.

## Validate

```sh
cd frontend
npm ci
npm test
npm run test:schema
npm run test:bundle
npm run build
npm audit --audit-level=high
```

The schema test uses a disposable local PostgreSQL-compatible engine with minimal simulated Supabase auth roles and JWT subject. It verifies migration syntax, ownership read/write/delete enforcement, cross-user reassignment rejection, answer/lesson bounds, generated correctness, upsert, and denial of unauthenticated access. This is not a substitute for live Supabase integration validation.

## Deployment

For Vercel, use the existing project, root directory `frontend`, Vite framework, Node 22.12+, install `npm ci`, build `npm run build` and output `dist`. Both root and frontend Vercel configurations support SPA deep links. Set the public Supabase environment variables (and Turnstile site key for public use) in the appropriate Vercel environment and rebuild. Preview first; verify storage, refresh, reset, direct URLs, and access isolation before promoting to production. Local-only mode runs without Supabase.

## Legacy research implementation

The original `backend/`, `ml_server/`, original React pages and datasets remain for authorized offline research and archival purposes. They are **not used** by the current portfolio application. The original setup used MongoDB, Express, and separate FastAPI inference for DistilBERT and CNN. The legacy research flow, data provenance, ethics approval scope, retention, and model evaluation must be independently reviewed before any collection of real participant data. Actual ML service integration and independently measured model metrics are not part of the current practice release. No existing MongoDB records have been migrated.

Do not deploy the legacy flow publicly without fixing authorization, raw-content/data handling, privacy, and prediction reporting issues. Keep any ML credentials server-side and rotate previously exposed secrets. Use authorized datasets and isolated test environments.

## Repository

https://github.com/Divyatej-2024/EnPhiSim
