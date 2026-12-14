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
- Status: Prepared; local verification and commit pending.
- References: Master plan §§1–3, 4.3, 6, 8.5, 10–13, 15.
- Scope: Persistent contributor rules, development log, ignore rules and Git initialization/checkpoint. No application scaffolding, database or feature code.
- Files: AGENTS.md, .gitignore, docs/DEVELOPMENT_LOG.md, PREPIFY_MASTER_PLAN.md (unchanged source content).
- Decisions: Use the canonical master-plan filename from §13; allow placeholder-only .env.example while excluding other .env files. Private storage directory names are reserved by ignore rules.
- Commands/results: Local repository inspection, ignore checks and Git checkpoint pending; record actual results here before marking complete.
- Limitations: Local Windows repository was not accessible during preparation. Build/type/lint/migration checks are not applicable before scaffolding.
- Git checkpoint: Pending.
