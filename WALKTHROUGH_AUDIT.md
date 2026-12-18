# Guided training conversion

## Repository evidence and source selection

- `backend/data/levels.json`: canonical ordered catalogue (39 entries including six review/bonus levels). Retained existing public course IDs, correct response indices and module boundaries.
- `frontend/src/pages/levels/templates/EnPhiSim_39Levels_Dataset.js`, `enphisim_dataset.json` (68 scenarios), and legacy templates: historical delivery channels and scenario categories. Public walkthroughs use original synthetic prose, not raw HTML, addresses, links or credentials.
- `ml_server/data/levels_complete.json` (39), `EnPhiSim_dataset.json` (6,900) and `scenarios_simplified.json` (6,600): research archives contain overlapping topics and inconsistent identifiers (bonus levels grouped at end, final aliases, overlapping scenario categories). They are not a reliable direct join to the backend catalogue. Kept segregated and preserved; no datasets/model files are imported by the new public training bundle.
- Existing Supabase migration and local storage: retain course version 1 and the answer index contract; no new database table or data migration required. Prior records remain valid responses under the same answer key but do not prove the learner completed the new walkthrough stages.

## Experience

Every one of the 39 public lessons is a four-stage walkthrough: inspect fictional evidence, independently verify against a synthetic reference, perform a simulated response, and debrief with a recommended action and case handoff. The learner must reveal each finding to progress; the accumulated record is visible. Incorrect choices are recorded and explained, with an option to retry from the beginning. No live sending, navigation, scanning, credential entry, attachment execution or inference takes place.

Only the final response is persisted using the existing Supabase schema. Unfinished investigation steps restart if the learner leaves or reloads a case; no raw evidence or user-entered data is stored. This deliberately preserves historical records and avoids a schema change. Results remain practice records, not certification or research scores.

## Scenario workspace expansion

The public experience now presents 39 individual synthetic case assignments, each with four artifact metadata fields, a separate authorized reference with three fields, and distinct safe/unsafe case outcomes. Eight visually distinct templates reflect the work channel (mail, finance, file, browser, mobile, identity, voice and security operations). The activity log updates immediately as the learner inspects, verifies and responds; displayed case times are fictional scenario time, not a real incident feed. No external communication or artifact execution occurs. All state remains in the current lesson except the existing final response record.

## Training assistant and learning centre

Added a global assistant and a case-local coach for all 39 levels. Reviewed responses adapt to the current walkthrough stage and do not disclose hidden findings or recommended answers before debrief. Optional on-device browser AI (Chrome Prompt API) classifies eligible coaching questions into a fixed allowlist of intent IDs; reviewed guidance is displayed rather than raw model output. No cloud provider, API key, external chat transmission or database migration is required. Real model availability depends on the browser and hardware, and activation may download a model. Unsupported browsers retain deterministic reviewed guidance. Automated tests mock the optional model API, verify output bounds/fallback and test the stage gates. Chat is transient. The learning centre adds case search, progress/workspace filters, glossary and response playbook; dashboard adds review recommendations and workspace coverage.

## Cyber defence curriculum expansion

The catalogue is append-only: original phishing cases retain IDs 1–39 and their answer positions. IDs 40–126 add 87 distinct investigations in 15 additional modules with synthetic observed records, independent baselines, a case-specific action, flawed decisions, explanation and handoff. All 126 remain guided four-stage exercises rather than live tooling. The learning centre filters by module, workspace and progress; the sidebar displays the selected module rather than 126 simultaneous buttons. The glossary and global assistant include the new learning principles. The additive Supabase migration widens the lesson constraint to 126 without changing the generated answer key, course version, ownership policies or existing records. Actual cloud sign-in/persistence still requires end-to-end validation in a configured deployment.

Covered foundations, network and wireless security, operating systems, identity, application and API security, cloud and containers, cryptography and data protection, SOC and threat intelligence, digital forensics, vulnerability management, secure delivery, governance, continuity, AI/OT/IoT security, malware defence and architecture. The catalogue is not an exhaustive certification syllabus or real tool lab: vendor-specific administration, specialized protocols, advanced cryptography, advanced forensics, compliance jurisdiction details and hands-on sandbox tools remain future depth. New lessons must keep published IDs stable and update the SQL boundary and validation tests in the same change.
