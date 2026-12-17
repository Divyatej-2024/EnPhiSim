# EnPhiSim — Development Roadmap

## Direction

Educational ML research.

## Current baseline

README describes React, Express and ML inference services. This is a documentation-based assessment, not a verified runtime audit.

## Milestones

### Phase 1

- [ ] Document research methodology and dataset provenance.

### Phase 2

- [ ] Evaluate classification on authorised datasets.

### Phase 3

- [ ] Validate fictional educational walkthroughs and accessibility.

## Definition of done

- [ ] Reproducible evaluation report and educational demo.
- [ ] Update README with verified functionality, setup and limitations.
- [ ] Record actual validation results; do not claim unrun tests passed.
- [ ] Review dependencies, privacy and secrets where applicable.

## Working agreement

Preserve existing functionality. Use separate development branches for substantial changes. Obtain approval before destructive changes, public deployments or paid provisioning. Use synthetic data and isolated authorised environments for security education. Review this roadmap after each milestone.

## Portfolio practice release (December 2026)

- [x] Defensive knowledge checks covering 39 original educational topics.
- [x] Local practice persistence, resume, results and reset.
- [x] Supabase personal practice-storage migration and authenticated RLS integration.
- [x] Unit, local SQL/RLS and build verification.
- [ ] Select the dedicated Supabase project, apply migration, verify live Auth and Data API isolation.
- [ ] Configure and validate Vercel preview; secure anonymous sign-in before wider access.
- [ ] Separately evaluate original ML research pipeline with authorized datasets; never substitute invented predictions or use the practice app for participant data.

## V2 maintainability follow-up

- [x] Replace the deprecated frontend toolchain with Vite/Vitest and supported React/Router versions.
- [x] Keep the existing SQL migration and strengthen local access-control and scoring tests.
- [x] Test build-time public-key guard and legacy configuration isolation.
- [x] Validate dependency tree and update deployment/CI definitions.
- [ ] Verify the new branch's GitHub CI and Vercel preview before merge.
- [ ] Choose an existing Supabase host; review shared Auth policies, apply and verify migration without altering other data.
