# EnPhiSim — Static audit

Date: 2026-12-11

## Scope and evidence

Default-branch recursive file inventory (186 blobs before this audit commit) and selected evidence: [backend/package.json](backend/package.json). Prior README and roadmap context used where available. This is a preliminary static audit, not a comprehensive line-by-line review.

## Verified findings

Backend has start and debug scripts but no test script; csurf dependency requires maintenance review.

## Prioritised recommendations

- [ ] P1 verify test runner and debug script target; review dependency support and evaluate educational ML with authorised datasets.
- [ ] P2 reconcile README feature claims with source and observed behavior.
- [ ] P2 record build/test results and dependency advisory review where applicable.

## Unverified items

Runtime behavior, full source coverage, dependency vulnerability status, deployment health and all test results remain unverified. No build or test was executed during this audit. No confirmed build failure is asserted. Placeholder and incomplete-feature findings are limited to evidence above.

## Completion criteria

Record reviewed files and actual validation outputs, resolve confirmed defects, update documentation and reassess release readiness. Use isolated authorised environments and synthetic data for educational security work.

## Supabase practice-mode update — 2026-12-17

- Default frontend replaced the legacy network-dependent research workflow with 39 safe fictional practice lessons and an honest answer-key dashboard.
- The previous game generated artificial confidence scores on prediction failures, and trusted browser-provided correctness in its MongoDB action route; this release does not call those paths.
- Added an isolated Supabase migration, anonymous-auth opt-in and local-only mode. No raw message, URL, credential or personal profile is persisted by the practice app.
- Local verification: CRA production build successful; 6 Jest tests passed (lesson state, simulated UI flow, and mocked Supabase API); PostgreSQL-compatible local migration and RLS policy test passed. Hosted Supabase and Vercel validation remain pending until a project is chosen and configured.

## V2 maintained toolchain audit — 2026-12-17

Baseline: main `839a84c49afdf92b93f84556482cf4d9fd44816f` (merged PR #16). GitHub Actions run 50160450931 succeeded; Vercel production for that commit was READY. A later automated Snyk dependency-fix preview errored and was not used as the base.

- Replaced deprecated Create React App and Jest with pinned Vite 8.4.4 and Vitest 5.1.2, React 19.3.1 and React Router 7.18.8. Removed unused legacy Axios/chart packages from the active build; their historical dependencies remain recoverable from Git history.
- Preserved all 39 practice lessons, local storage keys, routes and Supabase SQL migration unchanged. Extended temporary PostgreSQL checks to all 39 scoring keys, generated-score tampering, missing JWT subject, cross-user access and anonymous role denial.
- The default build no longer exposes arbitrary REACT_APP_ values. Only the three explicitly supported public configuration values are mapped; a secret-shaped database key fails the build. Bundle regression tests use synthetic markers only.
- Verified clean npm install, 6 application tests, expanded SQL tests, production build and npm audit (0 reported vulnerabilities, including dev dependencies). CI now runs these tests and the high-severity audit gate.
- Vercel project still has unused legacy backend/logging variables. Keep them unchanged until deployment and rollback requirements are reviewed; never export their values to the frontend.
- No EnPhiSim table or dedicated project was found in the three existing Supabase databases; each contains other application data. Hosted SQL/auth validation is blocked pending explicit selection of a target. No paid resource, legacy database change or production promotion made in this audit.
