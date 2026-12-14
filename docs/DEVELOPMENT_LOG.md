# Prepify development log

Record actual verification evidence for each phase. Do not mark a phase complete until its acceptance criteria pass and a stable Git checkpoint exists.

## Phase entry template
- Phase / date / status:
- Master-plan references:
- Scope and acceptance criteria:
- Files changed:
- Decisions and rationale:
- Commands executed:
- Results and manual verification:
- Known limitations / blockers:
- Git checkpoint:

## Phase 0 — Project conventions
- Status: Complete · 2026-12-14
- References: Master plan §§1–3, 4.3, 6, 8.5, 10–13, 15.
- Scope: Persistent contributor rules, development log, ignore rules and Git initialization/checkpoint. No application scaffolding, database or feature code.
- Files: `AGENTS.md`, `.gitignore`, `docs/DEVELOPMENT_LOG.md`.
- Decisions: Preserve the existing repository and template. Allow only the root placeholder `.env.example` under §12. Anchor `/resumes/` at the root so application routes stay trackable.
- Inspection: `git status --short --branch`, `git log -2 --oneline` and `git ls-files` showed a clean main branch at `260b0f9`. Reviewed the contributor rules against the plan, including all 20 invariants.
- Verification: PowerShell added carriage returns to the first `git check-ignore --stdin` probe. Rechecked with direct path arguments using `git check-ignore --`. All 18 sample paths for local configuration, dependencies, builds, uploads, backups and IDE files were ignored. The root environment template, migration SQL, seed script and resume route remained trackable. `git diff --cached --check` passed.
- Limitations: Build, type, lint and migration checks do not apply before scaffolding.
- Git checkpoint: `chore: establish Phase 0 contributor conventions and Git exclusions`.
