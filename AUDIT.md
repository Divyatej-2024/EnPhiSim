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
