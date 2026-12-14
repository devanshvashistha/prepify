# Prepify handoff to OpenCode

Open the existing Prepify repository as the workspace. Use one phase per session or message. This file is a handoff guide. PREPIFY_MASTER_PLAN.md and AGENTS.md govern the work.

## Starter prompt

```text
Continue Prepify with Phase 6 only. Read docs/OPENCODE_PHASES.md, including the shared instructions and the Phase 6 prompt. Follow AGENTS.md and PREPIFY_MASTER_PLAN.md. Inspect the current repository and development log, then implement, verify, document and locally commit this phase. Stop before the next phase.
```

For the next session, replace both instances of the phase number. Alternatively, paste the shared instructions followed by one phase block. Do not execute all sections in one run.

## Handoff state

At handoff, Phase 5 was complete at local commit b92e350 on main, seven commits ahead of origin/main. Use the local checkout or a copy containing those commits. A fresh clone from the remote may be missing work. Check the latest Git history and docs/DEVELOPMENT_LOG.md on each run. Keep all subsequent work intact.

Existing features include Better Auth with email verification, student onboarding and goals, permission-based admin access and audit history, Learn, Library, curriculum editing, prerequisites, bookmarks and revision-aware manual progress. The starter curriculum includes 45 lessons across DSA, DBMS, OS and CN. Do not recreate these features or assume a permanent admin account exists.

## Shared instructions for every phase

```text
Act as the implementation agent for the existing Prepify repository. Work only on the requested phase. Deliver working changes, not just a plan.

1. Read AGENTS.md, PREPIFY_MASTER_PLAN.md, README.md and docs/DEVELOPMENT_LOG.md. Check git status, recent commits, scripts, migrations and relevant code. Verify previous milestones. Preserve user edits. Briefly state the phase scope and acceptance checks, then proceed. If resuming partial work, finish only the missing parts.
2. Follow §§3–4, 6–8 and 10–15. Use the single Next.js App Router application, strict TypeScript, Tailwind, shadcn/ui, Lucide, Better Auth, Prisma 7 with the MariaDB adapter and MySQL 8. Reuse existing components, validators, services and repositories. Verify official compatibility before adding necessary, pinned dependencies. No re-scaffolding, separate backend or unrelated rewrites.
3. Validate server inputs and enforce session, ownership and least-privilege permissions on every protected operation. Audit important admin changes. Preserve historical versions and missing-data semantics. Never fake metrics, integration success, credentials or test outcomes. Follow §15 for approval and documentation of actual scope or research changes.
4. Use additive migrations where possible. Update prisma/runtime-grants.sql, seed scripts and placeholder-only .env.example when needed. Keep runtime and migration credentials separate. Never print or commit secrets, private files or personal dumps. Use isolated synthetic test data. Do not reset existing databases or alter real accounts for testing.
5. For schema changes run npx prisma validate and npm run prisma:generate. Verify npm run db:deploy and the required grants on an appropriate test database. Run npm run typecheck, npm run lint and npm run build. Start or reuse the app for structured manual checks, including responsive UI, error states and unauthorized access. Fix failures and retest. Report real blockers and continue independent work.
6. Update docs/DEVELOPMENT_LOG.md with scope, files, decisions, exact commands, results and limitations. Maintain README and relevant technical documentation. Review the diff, check for secrets and whitespace, stage only phase changes and commit a stable local checkpoint. Preserve unrelated changes. No push. Report acceptance results, commit hash, Git status and remaining limitations. Stop at this phase.
```

## Phase 6 — Aptitude, quizzes, mock tests and analytics

```text
Implement Phase 6 only — Aptitude, quizzes, mock tests and analytics. Apply the shared instructions in docs/OPENCODE_PHASES.md.
Read §§5.2, 5.9–5.14, 5.17, 5.19, 5.21 and 9.2. Extend the existing Learn, Library, dashboard and admin workflows.

- Cover every quantitative, logical and verbal topic in §5.13 with navigable content and timed or untimed practice. Provide original, checked starter questions and explanations. Make the seed repeatable without overwriting editorial work.
- Give authorized admins audited controls for categories, versioned questions, choices, explanations, difficulty, publication, topic quizzes and full-length mocks. Configure counts, subject distribution, instructions and duration. Report an insufficient question pool before starting.
- Implement start, save responses, resume, expiry, submission, scoring, history and permitted post-submission review. Fix question versions and ordering at start. Keep keys and explanations out of pre-review client payloads, including React Server Component data. Enforce ownership, deadlines and idempotent finalization on the server.
- Show accuracy, time, subject/topic breakdowns, weak areas, revision suggestions and recent attempts. Keep existing self-checks ungraded and manual progress separate. Exclude assessment results from coding competency.

Prove a timed and untimed attempt, a mixed-subject mock, refresh/resume, expiry, duplicate submission, cross-student denial, unavailable questions and unchanged historical review after a question edit. Verify dashboard and admin views. Stop before interview or resume work.
```

## Phase 7 — Interview preparation and private resumes

```text
Implement Phase 7 only — Interview preparation and private resumes. Apply the shared instructions in docs/OPENCODE_PHASES.md.
Read §§5.2, 5.15–5.17, 5.19, 5.21, 8.1–8.4 and 9.2. Reuse the library, progress, permissions and audit patterns.

- Cover all twelve §5.15 categories with original starter material, difficulty and category filters, approved answers and references, bookmarks, preparation/revision status and progress. Add audited admin question-bank and publication controls.
- Build private resume upload, version history, metadata, optional target role, rename, download and deletion. Link to an application only if that record type already exists. Preserve appropriate history without retaining deleted files unnecessarily.
- Document allowed types and enforce type, content and the 10 MB maximum server-side. Generate storage keys, keep files outside public paths and Git, authorize each operation against the session owner, use safe download headers and handle partial failures. Document storage configuration and backup implications.

Verify two students cannot list, read, edit, download or delete each other’s files. Check anonymous and admin denial, size boundaries, invalid content, multiple versions, failed storage operations, deletion, interview status persistence and unpublished questions. Exclude AI interviewing, automatic grading, ATS scoring and resume generation.
```

## Phase 8 — Platform adapters and unified coding activity

```text
Implement Phase 8 only — Platform adapters and unified coding activity. Apply the shared instructions in docs/OPENCODE_PHASES.md.
Read §§5.2–5.4, 5.19–5.21, 6, 7, 8 and 9.2. Establish a truthful source of coding evidence.

- Check current official access options and terms for LeetCode, CodeChef, HackerRank and GeeksforGeeks. Document dated sources, permitted fields, limitations and live verification per platform. Implement a separate adapter per platform behind one contract. Return explicit unsupported or unavailable states where access is absent. Never bypass restrictions.
- Implement identifier/profile URL validation, connection, disconnection, existence checks where supported, initial/manual sync, status, errors, last success and field availability. Distinguish profile existence from ownership. Only claim verified ownership with actual evidence. Do not fetch arbitrary user URLs.
- Normalize the fields in §5.4. Preserve source IDs, quality, retrieval time and unknown values. Count a repeated problem once per platform while retaining available event evidence for consistency. Keep matching records from different platforms distinct. Protect ownership, minimize stored data and prevent retry duplication.
- Add supported activity filters, dashboard summaries and permission-checked admin monitoring. Isolate timeouts, rate limits, format changes and outages. Prepare the sync service for Phase 12 scheduling.

Verify repeated and overlapping imports, missing fields, cross-platform duplicates, disconnection, access denial and source failures. Separate fixture tests from permitted live checks in the report. Never present test activity as student data. Defer scoring to Phase 9.
```

## Phase 9 — Competency scoring and snapshots

```text
Implement Phase 9 only — Competency scoring and snapshots. Apply the shared instructions in docs/OPENCODE_PHASES.md.
Read §§1.1, 5.2, 5.4–5.5, 5.19, 5.21, 6, 7, 9.3–9.4 and 15. Use Phase 8 evidence only.

- Implement independent 0–100 DSA, problem-solving consistency, coding practice depth and topic coverage breadth calculations. Apply the §5.5 weighted rubric to normalized solved volume, difficulty, recency and coverage. Document per-dimension transformations, windows, units, thresholds, weights, rounding and evidence requirements. Follow approved values where present. Label unspecified tunings as provisional and configurable. Obtain approval before changing model inputs or meanings.
- Exclude missing attributes and renormalize available weights. Report insufficient evidence explicitly. Preserve real observed zeros. Explain factor contributions, coverage, freshness and uncertainty. Never substitute raw solved counts, manual checks or assessment results.
- Add permission-checked, audited, validated scoring configuration versions, recalculation after ingestion, immutable snapshots, history and student dashboard explanations. Persist enough input provenance, evaluation time and configuration to reproduce a result.

Before running tests, document expected behavior for all eight §9.3 scenarios. Test determinism with a fixed evaluation time, missing attributes, insufficient evidence, duplicate imports, changed configuration and historical replay. Identical evidence with different goals must produce identical competency. Record measured results and limitations. Leave benchmark comparison to Phase 10.
```

## Phase 10 — Placement benchmarks and skill gaps

```text
Implement Phase 10 only — Placement benchmarks and skill gaps. Apply the shared instructions in docs/OPENCODE_PHASES.md.
Read §§5.1–5.2, 5.5–5.7, 5.19–5.21, 6, 7 and 9.2–9.3. Inspect existing placement tiers, goal selection history and pending evaluation requests. Preserve onboarding and current selections.

- Implement audited admin tier creation, editing, activation and deactivation. Support immutable effective benchmark versions with four validated 0–100 targets, rationale and descriptions. Cover Service-based SDE, Product-based SDE and Core/Analyst. Clearly label provisional reference values. Never claim company cutoffs or guaranteed placement.
- Compute each signed gap as target minus current competency. Rank positive gaps with documented priorities and tie handling. Show strengths, met targets and unavailable dimensions separately. Preserve benchmark, goal, scoring and competency snapshot references.
- Evaluate pending selections safely and refresh on goal changes, new competency and applicable benchmark changes. Handle inactive tiers, absent benchmarks and insufficient data. Add current-versus-target, priority explanations, dashboard summaries and history.

Verify positive, zero, negative and unknown gaps, invalid targets, tied priorities, a goal switch with unchanged competency, benchmark replacement, pending request replay and unchanged historical comparisons. Expose current results for Phase 11 without generating roadmaps yet.
```

## Phase 11 — Personalized roadmaps

```text
Implement Phase 11 only — Personalized roadmaps. Apply the shared instructions in docs/OPENCODE_PHASES.md.
Read §§5.2, 5.5–5.9, 5.17, 5.19–5.21, 6, 7 and 9.2–9.3. Reuse the Phase 5 prerequisite graph, published content, task revisions and progress. Consume Phase 10 versioned evaluations.

- Implement a deterministic rule-based planner using current competency, selected tier, priority gaps, relevant topics, prerequisites, approved resources, practice tasks and completion. Document mappings, priority rules, tie breaks and material-change criteria.
- Order dependencies before advanced work. Handle cycles, unavailable prerequisites, archived resources, insufficient evidence and no positive gaps honestly. Prevent locked tasks from appearing as immediately actionable.
- Build a student roadmap and dashboard with next actions, priority, rationale, prerequisites, external practice links, resources and not-started, in-progress and completed states. Preserve appropriate progress across revisions.
- Store timestamped versions, input references and understandable explanations of additions, removals and priority changes. Respond to meaningful goal, evidence, progress and curriculum changes. Suppress duplicate versions on identical inputs.

Verify chained and shared prerequisites, unavailable content, completion and reopening, unchanged reruns, changed goals, revised resources and historical explanations. Test different synthetic profiles. Keep machine learning and full knowledge-graph planning out of scope.
```

## Phase 12 — Adaptive evaluation, notifications and remaining moderation

```text
Implement Phase 12 only — Adaptive evaluation, notifications and remaining moderation. Apply the shared instructions in docs/OPENCODE_PHASES.md.
Read §§5.2–5.8, 5.17–5.21, 6, 8, 9.2, 11 and 15. Integrate the existing services without duplicating their rules.

- Implement durable scheduled platform sync and weekly re-evaluation plus authorized manual runs. Use deployment-compatible scheduling, authenticated triggers, persisted runs, concurrency protection, bounded retries and recovery after interruption. Avoid in-process timers.
- Orchestrate retrieval, validation, deduplication, competency, gaps, roadmap updates and meaningful notifications. Distinguish a failed sync from no activity. Handle time-driven recency changes. Preserve previous valid results and freshness information. Avoid duplicate activity, roadmap versions and alerts.
- Add student notification history, read state and pending actions. Provide authorized admin controls for sync, job status, timestamps, sanitized failures, retry, evaluation history, notifications and relevant settings. Audit operational changes.
- Check §§5.17–5.18 against existing work. These required workflows have no dedicated phase row. If still missing, complete them here before Phase 13, documenting this sequencing choice. Students submit resources, notes or links, view status and edit or withdraw pending submissions. Validate metadata, URLs, file types, size and ownership. Flag likely duplicates. Limit pending access to owners and authorized reviewers. Record reviewer, reason, time and decision. Support approval, rejection, changes requested, resubmission and status notifications. Only approved versions enter the shared library. Prevent edits from bypassing review.

Exercise scheduled and manual runs, overlap, failure, retries, restart, unchanged and changed evidence, notification deduplication and moderation visibility across two students and a reviewer. Document actual scheduler setup and any unverified hosting steps. Do not claim a live schedule from a local simulation.
```

## Phase 13 — Integration, security, manual QA and performance

```text
Implement Phase 13 only — Integration, security, manual QA and performance. Apply the shared instructions in docs/OPENCODE_PHASES.md.
Read §§4.3, 5.2, 5.21, 6, 8–10 and 14. Check the whole application against the master plan. Fix integration defects within approved scope.

- Create a traceable verification matrix for every §9.1 check, all 20 §9.2 workflows and all eight §9.3 scenarios. Record expected outcomes before execution, actual outcomes, environment, evidence, failures, fixes and retests. Mark blocked checks explicitly.
- Complete the integrated dashboard and admin coverage. Preserve distinct imported, manual, assessment and missing/stale states. Review responsive layouts, keyboard use, loading, empty, error and recovery states.
- In an isolated environment with synthetic accounts, verify server permissions, student isolation, private storage, session and role changes, timing, moderation, audit history, version replay, data integrity, outage handling and job recovery. Check fresh migrations, upgrades, seed reruns, restricted runtime grants and secrets hygiene.
- Measure representative dashboard response and concurrency on an authorized test environment. Document dataset, hardware, workload, percentile latency, throughput and errors. Compare with §8.3 planning targets of about 500 concurrent users and 2–3 seconds. Keep external providers out of load tests. Do not infer 99.9% availability from a short test.

Deliver a reproducible QA report and release-blocker list. Fix and rerun failed checks where possible. Do not mark untested workflows as passed or deploy during this phase.
```

## Phase 14 — Deployment, documentation and final evaluation

```text
Implement Phase 14 only — Deployment, documentation and final evaluation. Apply the shared instructions in docs/OPENCODE_PHASES.md.
Read §§1.1, 3, 6, 8–10 and 11–15. Start from the Phase 13 report. Resolve outstanding release blockers and assess every §14 criterion.

- Prepare a reproducible deployment for the approved host. Document compatible runtimes, installation, builds, environment validation, separate MySQL runtime/migration credentials, grants, migrations, safe seeds, one-time admin setup, email verification and reset delivery, private persistent storage, platform configuration, authenticated scheduling, HTTPS, monitoring and rollback. Keep secrets out of Git and logs.
- Document and test database and private-file backup and recovery together in an isolated destination. Verify ownership and metadata after restoration. Rehearse clean setup and post-deployment checks including health, auth, private downloads, admin permissions and job execution. Use an authorized deployment target only. If none is available, finish local rehearsal and report exactly what remains for deployment.
- Update README, placeholder environment example, architecture and operations notes, maintenance and handover instructions, known limitations and development log. Document scoring assumptions, benchmark versions, source availability and roadmap rules.
- Produce the final evaluation report against §§9.2–9.4 and 14. Separate actual synthetic, integration and performance results from proposed expert relevance ratings, independent assessment agreement, SUS and a four-to-six-week longitudinal study. Never invent participant data or claim validated accuracy, learning impact, uptime or hiring outcomes.

Report the final release decision, evidence, deployment status, unresolved risks, recovery procedure and local Git checkpoint. Do not publish, push or incur costs without authorization.
```
