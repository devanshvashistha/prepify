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

## Phase 1 — Application foundation

- **2026-12-14 · Complete** — Master plan §§3, 8.4–8.5, 11.1 and 12. Scope covers startup, the responsive shell, typed configuration and a live MySQL 8 probe.
- **Files** — Root npm, TypeScript, ESLint, Next, PostCSS, shadcn and Prisma configuration, lockfile, `.env.example`, `.gitignore`, `README.md`, `prisma/schema.prisma`, `src/{app,components,lib,server,validation}` and this log.
- **Decisions** — Followed the [Next.js installation guide](https://nextjs.org/docs/app/getting-started/installation), [manual shadcn/ui setup](https://ui.shadcn.com/docs/installation/manual) and [Prisma MySQL guide](https://www.prisma.io/docs/orm/overview/databases/mysql). Used `npm install --save-exact` and `npm install -D --save-exact`. Pinned Next.js and its ESLint config at 16.5.1, React at 19.3.1 and Prisma CLI, client and adapter at 7.10.1. The adapter brings mariadb 3.5.4. Kept ESLint 9 for plugin peer compatibility despite npm's end-of-support warning. Revisit when the React plugin supports ESLint 10. Deferred date-fns and authentication. Disabled Next's automatic AGENTS.md edits.
- **Checks** — On Windows with Node 25.6.1 and npm 11.21.3, `npm run prisma:generate`, `npx prisma validate`, `npm run lint`, `npm run typecheck` and `npm run build` passed after correcting the local font import. `npm ci --dry-run --offline --no-audit --ignore-scripts` checked the lockfile. An empty environment passed to `readEnv` reported all three required names. Invalid process overrides stopped Next type generation without displaying values.
- **Runtime** — `npm run dev` and `next start` served HTTP 200 for the home page. The initial health request returned 503 with only an unavailable status. Configured the server public key and replaced a MariaDB-only query timeout with a socket timeout. After restart, `curl.exe -i` confirmed uncached HTTP 200 and connected status in development and production. Verified MySQL 8.4.13 directly. Checked desktop sidebar toggling and the 375×680 drawer including Escape and focus return.
- **Local instance** — The installed service runs MySQL 9.7. Left it unchanged and ran the verified MySQL 8.4 ZIP separately on loopback port 3384. The local app uses an ignored `.env`. The instance's administrative option file is private to the local setup outside Git. This instance has no Windows service. After a reboot, restart it from PowerShell if using that setup.

```powershell
$base = "$env:LOCALAPPDATA\PrepifyMySQL84"
$bin = "$base\mysql-8.4.13.1-winx64\bin"
Start-Process "$bin\mysqld.exe" -WindowStyle Hidden -ArgumentList '--no-defaults', "--datadir=`"$base\data`"", '--port=3384', '--bind-address=127.0.0.1', '--mysqlx=OFF'
# To stop the instance later, run the following command separately.
# & "$bin\mysqladmin.exe" "--defaults-file=$base\admin.ini" shutdown
```

- **Limitations** — No application models, migrations, authentication or feature pages. Remote database TLS and a second machine install were not tested.
- **Git checkpoint** — `feat: scaffold Prepify shell and verify MySQL connectivity with Prisma 7`.

## Phase 2 — Identity and access

- **2026-12-14 · Complete** — Master plan §§3, 4.3, 5.1, 7.2, 8.1, 9.1, 11–13. The phase gate covers authentication and student/admin separation. Profiles and onboarding remain in Phase 3.
- **Files** — Prisma schema, identity migration, grants and CLI config, bootstrap script, dependency manifests, Next and environment configuration, auth handler, route groups, auth and sign-out forms, server database adapter, authentication and access services, validation, README and this log.
- **Compatibility** — Checked [Better Auth's Prisma guide](https://www.better-auth.com/docs/adapters/prisma), [Next.js integration](https://www.better-auth.com/docs/integrations/next) and [rate limiting](https://www.better-auth.com/docs/concepts/rate-limit), npm peer ranges and the installed adapter's MySQL types. Pinned Better Auth 1.7.30 with Prisma 7.10.1. Used React Hook Form and the Zod resolver, Nodemailer for SMTPS, and tsx for first-admin provisioning.
- **Database** — Generated SQL with `prisma migrate diff --from-empty`, added case-sensitive token comparisons and ran `npm run db:deploy` on MySQL 8.4.13. Applied `prisma/runtime-grants.sql`. Registration initially failed because Prisma inserted restricted fields. Declaring MySQL-generated defaults let registration pass without granting role or status writes. `prisma migrate status` reports up to date. A live schema diff proposes restating the same STUDENT and ACTIVE defaults because MySQL introspects them as enum literals. Review and omit these redundant statements in future migrations.
- **Checks** — `npm run prisma:generate`, `npx prisma validate`, `npm run typecheck`, `npm run lint` and `npm run build` passed. Verified anonymous redirects, rejected role input and untrusted origin, student registration, hashed credential storage, HttpOnly sessions, audited admin bootstrap, both role redirects, disabled-user denial, logout, local recovery, session revocation, single-use links and login with the new password. Checked login validation and registration at desktop and 375×700. Production smoke checks returned 200 for registration and login, 401 for incorrect passwords, 429 for excess attempts and 503 for recovery without SMTP.
- **Cleanup and limitations** — Removed temporary accounts and captured test mail. The bootstrap audit event remains with a null target. No permanent admin was provisioned. Local runtime, migration and signing secrets were absent from all 51 candidate files. External mail delivery and a production reverse proxy were not tested. Registration does not verify the email address.
- **Git checkpoint** — `feat: add Better Auth identity, recovery and student/admin access boundaries`.

## Phase 2.1 — Email ownership

- **2026-12-14 · Complete** — Approved change to §§4, 5.1, 8.1, 9, 11 and 15 before onboarding. Updated the master plan, AGENTS.md, README, environment template, admin bootstrap guidance, auth handler and validation, auth forms and pages, server auth, access, mail and verification services.
- **Decisions** — Used [Better Auth email verification hooks](https://www.better-auth.com/docs/concepts/email) and [database rate limits](https://www.better-auth.com/docs/concepts/rate-limit). Reused User.emailVerified and Verification without a migration. A 30-minute random secret is bound to the account and address, stored as a digest and replaced on resend. A confirmation POST consumes it transactionally and clears prior sessions. Both roles must sign in again.
- **Checks** — `npm run lint`, `npm run typecheck` and `npm run build` passed. A temporary Node HTTP check against development and MySQL verified mail capture, unverified sign-in denial, expiry, replacement, tampering, replay, concurrent redemption, verified role boundaries and old-session denial. Corrected the test's link extraction to exclude the mail footer and reran after the rate window reset. Three resend attempts succeeded and the fourth returned 429. Removed test accounts, messages and temporary script.
- **Production and limitations** — A temporary `next start` served login, confirmation and resend pages with HTTP 200. Registration, resend and recovery returned 503 without SMTP. External SMTP delivery was not tested. Git ignores local mail and credentials. Checked 54 candidate files for local secrets.
- **Git checkpoint** — `feat: require single-use email verification before workspace access`.

## Phase 3 — Student onboarding and dashboard

- **2026-12-14 · Complete** — §§4.3, 5.1–5.2, 5.6, 6, 7.2, 9 and 11. Verified students can resume setup, edit their profile and change their goal. The dashboard reads the signed-in student's saved data.
- **Files** — Prisma schema, student profile migration, runtime grants, student dashboard, onboarding, profile and goal pages, navigation, forms, profile route, validation, access and student services, student repository, README and this log.
- **Decisions** — Required name, institution, discipline and graduation year (1900 through current UTC year plus ten). Degree is optional. The profile row records the academic step. A goal and completion date must be present together. The first selection and each actual change append a pending evaluation request atomically. Repeated saves preserve the original completion date. The database migration includes the three §5.6 tiers. No new packages.
- **Migration** — Generated SQL with `prisma migrate diff` between the two schemas. MySQL rejected cascading tier ID updates on a checked column during `npm run db:deploy`. Changed the relation to restrict updates, inspected existing constraints, applied the remaining SQL and ran `prisma migrate resolve --applied 20261214111000_student_profile`. Applied the three additional runtime grants. Both complete migration scripts then passed on an empty temporary MySQL 8 schema with three tiers. Removed that schema. `prisma migrate status` reports up to date.
- **Verification** — `npx prisma format`, `npm run prisma:generate`, `npx prisma validate`, `npm run lint`, `npm run typecheck` and `npm run build` passed. Temporary HTTP checks verified setup redirects (including streamed redirects), saved progress, edits, goal history, unchanged goal resubmission, student isolation and rejection of unauthenticated, unverified, admin, cross-origin, owner override, invalid year and invalid goal requests. Completed setup in a desktop browser, inspected the dashboard at 375×800, changed the institution, reloaded and confirmed persistence. Signed out and removed disposable users and test records.
- **Limitations** — Coding evidence, scoring, benchmark comparisons, gap evaluation and roadmap prioritization follow in later phases. No evaluation worker runs yet. The dashboard shows all four dimensions as unavailable.
- **Git checkpoint** — `feat: persist student onboarding, placement goals and dashboard profiles`.

## Phase 4 — Admin foundation and subject catalog

- **2026-12-14 · Complete** — Master plan §§4.2–4.3, 5.21, 6, 7, 8.1, 9, 11–13. Implemented a permission-aware overview, account search and filters, role and status management, subject lifecycle and paginated audit history.
- **Files** — Prisma schema, admin migration, runtime grants, bootstrap script, admin layout and pages, admin API route, navigation, dialogs, pagination, validation, server service and repository, README and development log. No new dependencies.
- **Decisions** — The first admin and pre-existing admins retain all permissions. Student management, content and audit permissions can be delegated separately. Managing admin access requires all four permissions. Reads use current grants. Mutations recheck grants in serializable transactions, reject stale versions and self-changes, revoke sessions after access changes and append audit events atomically. Subject archiving preserves history.
- **Database** — Generated the migration with `prisma migrate diff`, ran `npm run db:deploy` on local MySQL 8 and applied four incremental runtime grants. Tested a fresh deployment with the same grants and one-time bootstrap in an isolated schema. Removed temporary databases, accounts and server after verification. No permanent administrator was created.
- **Verification** — `npx prisma validate`, `npm run prisma:generate`, `npm run typecheck`, `npm run build` and `npm run lint` passed after removing an unused import from the temporary check. A production-mode HTTP check covered unauthenticated, student and restricted admin requests, origin checks, actor spoofing rejection, self-protection including case variants, promotion, demotion, session revocation, stale edits, duplicate subjects and archive/restore. Confirmed nine expected audit entries including bootstrap. Browser checks covered desktop counts, mobile permission changes, subject creation, audit history and logout at 375×780.
- **Limitations** — Local tests used the shared rate-limit bucket. Course hierarchy, student publication, assessments, scoring and integrations remain with their planned phases.
- **Git checkpoint** — `feat: add permission-checked admin accounts, subject catalog and audit history`.

## Phase 5 — DSA, DBMS, OS and CN learning modules

- **2026-12-14 · Complete** — Master plan §§5.9–5.12, 5.17, 6, 11–13. Added published course hierarchies, short notes, ungraded practice, external links, filters, private bookmarks, progress and next-topic suggestions.
- **Files** — Prisma schema, learning migration, grants, curriculum and seed script, package scripts, student dashboard, navigation, Learn and Library pages, admin content and audit pages, editor, study controls, API handlers, services, repository, validation and README. No new dependencies.
- **Decisions** — Students can preview published topics. Completion and suggestions require a satisfied prerequisite chain. Count lessons, falling back to links for topics without lessons. Edits to item content retain bookmarks and require review for current completion. The CONTENT permission gates audited edits. Reject cycles and stale versions.
- **Database** — Ran `npx prisma format`, `npm run prisma:generate`, `prisma migrate diff`, `npm run db:deploy`, applied the incremental runtime grants and ran `npm run db:seed-learning` twice. Verified four subjects, 11 units, 45 topics, 45 lessons, 14 external problems, three readings and 40 prerequisite links without duplicates.
- **Verification** — Prisma validation, lint, strict type check and production build passed. Deployed fresh migrations and runtime grants to isolated local MySQL 8. Production HTTP checks covered two students and a content admin, course pages, difficulty filtering, origin and session checks, role and owner spoofing, completion, undo, unlocks, bookmarks, cycle prevention, audit records, stale writes and revised lessons. Fixed HTTPS validation after a draft creation failure. The rerun accepted a valid draft, hid it from students and rejected an unsafe URL. At 375×780, checked dashboard navigation, lesson explanation, completion, updated suggestion and logout. Removed temporary accounts, schema and preview server.
- **Limitations** — External availability can change. Progress is self-reported. Graded assessments, student submissions and moderation, platform imports and scoring remain separate work. Local Better Auth used a shared rate-limit bucket without a trusted client IP header.
- **Git checkpoint** — `feat: add four learning modules with prerequisites, resources and manual progress`.

## Phase 6 — Aptitude, quizzes, mock tests and analytics

- **2026-12-14 · Complete** — Master plan §§5.2, 5.9–5.14, 5.17, 5.19, 5.21, 6, 8 and 9.2. Added 24 aptitude topics, 69 topic quizzes, a 30-question mixed mock, versioned authoring, timed and untimed attempts, review, history, subject/topic accuracy, elapsed time and revision links.
- **Files** — Prisma schema, assessment migration, grants, question bank and seed, package script, validation, admin repository and services, assessment services, student attempts API, student and admin pages, components, navigation, dashboard, README and log. No new dependencies.
- **Decisions** — Use existing curriculum categories and CONTENT grants. Store the paper revision and ordered question snapshots on each attempt. Restrict writes by owner, active state, server deadline and version. Score saved responses once on submission or the first relevant request after expiry. Keep solutions out of active student payloads and audit metadata. Preserve manual marks and coding competency separately.
- **Database** — Ran `npx prisma format`, `npx prisma migrate diff`, `npm run prisma:generate`, `npm run db:deploy`, applied three scoped runtime grants and ran `npm run db:seed-assessments` twice on local MySQL 8. The second run skipped existing content. Fresh isolated deployments used both seeds and the runtime grants.
- **Verification** — `npx prisma validate`, `npm run typecheck`, `npm run lint` and `npm run build` passed after moving remaining-time calculation to the service. Production HTTP checks covered two students, a content admin and audit-only access. Verified origin, role, ownership, question secrecy, untimed resume, stale saves, editing a question during an attempt, duplicate submission, historical scoring, dashboard, history, mandatory mock timing, five subjects, expiry with an adjusted test deadline, rejection of late changes, pool shortage, audit restrictions, archive visibility and unchanged study marks. At 375×780, selected a timed quiz answer, reloaded, confirmed countdown and saved choice, submitted, checked score and explanation and signed out. Temporary schemas, accounts and servers removed.
- **Limitations** — One original three-choice question per starter topic. The mixed mock reuses those questions. Time reflects elapsed duration including breaks. The local preview used Better Auth’s shared rate-limit bucket. No claims of assessment validity or coding competency.
- **Git checkpoint** — `feat: add aptitude, versioned quizzes, timed mocks and assessment history`.

## Phase 7 — Interview preparation and private resumes

- **2026-12-14 · Complete** — Master plan §§5.15–5.17, 5.19, 5.21, 6–9. Added 24 questions in 12 categories, filters, guidance, references, bookmarks, self-tracked preparation, audited publishing and private resume version management.
- **Files** — Prisma schema, interview and resume migration, runtime grants, interview seed, package script, validation, student access, assessment and admin services, interview and resume services, student routes and pages, navigation, library, admin editor, audit, README and development log. No new dependencies.
- **Decisions** — Existing CONTENT permission gates edits. Revisions preserve bookmarks and flag studied items for revision. PDF-only uploads up to 10 MiB use UUID identifiers and private MySQL binary storage for atomic writes. List queries exclude bytes. Deleting a version clears file and descriptive metadata while retaining version history. Optional target role only because the project has no application tracker.
- **Database** — Ran `npx prisma format`, `npx prisma migrate diff`, `npm run prisma:generate`, `npm run db:deploy`, applied the three incremental runtime grants and ran `npm run db:seed-interviews` twice. First run added 24, second added zero. Applied fresh migrations and all grants and seeds to isolated MySQL 8.
- **Verification** — `npx prisma validate`, `npm run typecheck`, `npm run lint` and `npm run build` passed. Production HTTP checks verified student isolation, anonymous and admin denial, origin checks, interview filters, private status, editorial permissions, stale revisions, publication, audit, assessment access and resume lifecycle. Rejected malformed content, incorrect extension or MIME and a PDF one byte over the limit. A 10,485,760-byte PDF downloaded identically. Checked two versions, rename, stale deletion, attachment headers, cleared file and fields after deletion, storage failure with no partial row, and recovery. At 375×780, verified resume rename, answer guide, bookmarking, progress and logout. Removed disposable accounts, schema and preview.
- **Limitations** — Structural PDF checks only. Backup copies can retain earlier versions. Production backup rehearsal is pending. Local Better Auth used a shared rate-limit bucket. Interview preparation is self-reported.
- **Git checkpoint** — `feat: add interview practice and private resume version management`.

## Phase 8 — Coding profiles and unified activity

- **2026-12-14 · Implemented with external access limitations** — Master plan §§5.2–5.4, 5.19–5.21, 6–9. Added profile connections, initial and manual sync, user-file imports, run status, field availability, filtered history, dashboard summaries and restricted monitoring.
- **Files** — Prisma schema, migration and runtime grants, environment example and validation, adapter definitions, feed transport, sync and read services, API route, student and admin pages, navigation, controls, dashboard, package script, synthetic checks, README and [integration notes](CODING_ACTIVITY.md). No new dependencies.
- **Decisions** — Four platform adapters share a strict schema. Process only authorized feeds or student-supplied records. File imports never advance feed success time. No proof of profile ownership. Preserve dated events, group problems once per platform, keep missing values unavailable and retain disconnected history. No scoring or scheduling in this phase.
- **Database** — Ran `npx prisma format`, `npx prisma migrate diff`, `npm run prisma:generate`, `npm run db:deploy` and applied three incremental grants. Verified fresh MySQL migrations, grants and seeds separately.
- **Verification** — `npx prisma validate`, `npm run check:coding`, `npm run typecheck`, `npm run lint` and `npm run build` passed. Isolated production HTTP tests used a temporary TLS feed, two students and an admin. Verified account and origin checks, allowed URLs, field availability, duplicate and overlapping batches, multiple platforms, preserved attempt evidence, timeout, rate limits, missing profiles, invalid responses, failures during unrelated page reads, sync concurrency, retained last success, filters, disconnect/reconnect and restricted admin data. Mobile check at 375×780 covered the dashboard, file-only state, timeout and successful retry against the fixture. Removed temporary database, accounts, servers and certificate files.
- **Limitations** — No authorized live practice feed was configured for any platform. The JSON format is specific to Prepify. Server-side grouping currently reads matching student events before pagination. Load evaluation remains pending. Better Auth used its shared local rate-limit bucket.
- **Git checkpoint** — `feat: add coding profile adapters, activity imports and sync monitoring`.

## Phase 9 · Coding competency and history · 14 December 2026

- **Scope** — Added Prisma scoring configuration and snapshot tables, runtime grants, validation, scoring engine, transactional coding hooks, student report and dashboard summary, refresh endpoint, admin editor and audit filter. Added `scripts/check-competency.ts`, README upgrade notes and [rules and synthetic results](COMPETENCY.md).
- **Decisions** — Version 1 uses provisional settings, UTC windows, per-platform problem grouping and explicit DSA aliases. Only full-access admins publish settings with an audited rationale. Goals, lessons and assessments stay separate.
- **Commands** — Ran Prisma format, migrate diff and validate, `npm run db:deploy`, runtime grants, `npm run prisma:generate`, `npm run check:competency`, `npm run typecheck`, `npm run lint` and `npm run build`. All passed.
- **Results** — Eight synthetic scenarios passed. Corrected an attempts-only assertion to account for recency credit. A disposable MySQL production preview caught an empty POST stream being rejected. After the fix, refresh, deduplication, student isolation, role checks, invalid and stale edits, audited publication, exact replay, unchanged history, disconnect and restoration passed. Verified the report, expanded weights and refresh at 375 px. Removed scratch data.
- **Limitations** — No live platform or outcome validation. Missing factors can raise scores. Full evidence snapshots increase storage and transaction cost with activity volume. Scale testing remains pending. Better Auth used a shared local rate-limit bucket.
- **Git checkpoint** — `feat: add explainable competency scores and versioned snapshots`.

## Phase 10 · Placement benchmarks and skill gaps · 14 December 2026

- **Scope** — Added Prisma migrations and grants, benchmark validation and administration, audit views, gap calculations and history, goal previews, dashboard and student report. Split scoring persistence into `src/server/services/scoring.ts` for reuse in learner transactions. Added README instructions, [benchmark rules](BENCHMARKS.md) and `scripts/check-gaps.ts`.
- **Decisions** — Provisional targets for three tiers, signed differences in hundredths and shared ranks for tied shortfalls. Full-access admins publish immutable versions. Reconcile on goal changes, competency updates and dashboard/report visits. No roadmap generation.
- **Commands** — Prisma format, migrate diff, validate, `npm run prisma:generate`, `npm run db:deploy`, incremental runtime grants, `npm run check:gaps`, `npm run check:competency`, `npm run check:coding`, typecheck, lint and production build passed.
- **Results** — Verified onboarding, pending replay, goal switching, competency reuse, imports, authorization, invalid and stale changes, tier lifecycle, audit and historical stability against an isolated MySQL production preview. At 375 px, expansion of the earlier comparison exposed local-time seed timestamps. Applied a UTC correction migration and verified chronology and rename handling on a fresh deployment. Removed temporary users and schema.
- **Limitations** — Targets need expert review. Publication applies on next evaluation or report access. Delayed selections use evidence available at processing. No scheduler or scale testing. Better Auth used a shared rate-limit bucket locally.
- **Git checkpoint** — `feat: add versioned placement benchmarks and ranked skill gaps`.

## Phase 11 · Personal roadmaps · 14 December 2026

- **Scope** — Added RoadmapVersion migration and insert grant, `src/lib/roadmap.ts`, roadmap persistence and comparison hooks, `/roadmap`, dashboard and navigation, synthetic checks, README and [planning rules](ROADMAP.md). Extracted the shared published course query to `src/server/repositories/courses.ts`.
- **Decisions** — Map coding shortfalls to DSA lessons and practice. Propagate rank through prerequisites, preserve revision-aware marks and suppress equivalent versions. Use the original gap snapshot as the source reference. Historical steps are read-only.
- **Commands** — Prisma format, migrate diff, validate, `npm run prisma:generate`, `npm run db:deploy`, runtime grant, `npm run check:roadmap`, `check:gaps`, `check:competency`, `check:coding`, lint, typecheck and production build passed.
- **Results** — Tested cycles, missing and shared dependencies, ties, empty states and priority changes. Disposable MySQL preview verified imports, concurrency, no duplicate versions, ownership, locked and stale requests, completion, reopening, goal changes, revisions, archives and pagination. At 375 px, confirmed next-step progression and read-only history. Clarified preserved progress on relocked steps and verified the new label on a fresh run. Removed temporary users and schemas.
- **Limitations** — Rules use the published DSA catalog. Curriculum edits apply on the next evaluation or dashboard, gaps or roadmap request. No scheduled jobs in this phase. Full version storage and recommendation quality need further evaluation. Better Auth used its shared local rate-limit bucket.
- **Git checkpoint** — `feat: generate prerequisite-aware personal roadmaps with version history`.

## Phase 12 · Adaptive evaluation, notifications and moderation · 14 December 2026

- **Scope** — Added MySQL jobs, attempts, settings, notices, submissions and reviews. Implemented trigger and runner, admin jobs and reviews, student inbox and submissions, dashboard actions, and library publication. Included §§5.17–5.18 before integration QA because the phase table has no separate moderation milestone. See [operations setup](OPERATIONS.md).
- **Decisions** — External one-minute trigger, weekly UTC admission, two-minute leases, three attempts and connection reservations. File-only profiles keep manual imports. Full-access admins manage schedules, jobs and notices. Content reviewers approve plain notes or HTTPS readings. Five-point score changes, availability and roadmap structure drive alerts.
- **Commands** — Prisma format, migrate diff, generate, validate, deploy and grants passed. Production build, typecheck, lint and `npm run check:operations`, `check:coding`, `check:competency`, `check:gaps`, `check:roadmap` passed. Excluded the generated Modernize runtime from ESLint.
- **Results** — Two concurrent trigger calls initially exposed a first-attempt MySQL deadlock. Narrowed recovery writes and used read-committed claims. Repeated disposable production checks yielded three unique weekly runs, six initial events, no duplicate alerts on replay, bounded failure with preserved data, 30 events after an authorized retry and successful expired-lease recovery after restarting Next.js. Simulated elapsed retry windows by advancing due dates. Verified permissions, two-student isolation, duplicate warnings, changes, resubmission, withdrawal, rejection, stale review protection, approval and notification reads. Checked mobile inbox and submission form at 375 px. Removed temporary users, schemas and fixtures.
- **Limitations** — Local preview used a simulated feed and direct authenticated trigger calls. No hosted schedule or live platform tested. Better Auth used its shared local rate-limit bucket. Rebuilt with a concurrent SMTP validator correction in the working tree after the earlier bundle rejected SMTPS. No mail delivery tested.
- **Git checkpoint** — `feat: schedule learner evaluations and add notifications and resource moderation`.

## Phase 13 — Integration and verification · 14 December 2026

- **Scope and files** — Dashboard, profile, admin accounts, student validation and repository, curriculum reads, planning services and scheduler. Added the nullable request timestamp migration, extended `scripts/check-competency.ts`, added `scripts/dashboard-load.mjs` and documented the matrix in [QA.md](QA.md) and README.
- **Decisions** — Audited reversible deletion requests with manual review. Separate seven-day indicators for current lesson marks and import freshness. Compare scores within a configuration only. Reuse lesson data, align transaction wait with pool acquisition and serialize weekly slot allocation.
- **Commands** — `npm run db:deploy`, three seed scripts twice on disposable schemas, `npx prisma validate`, `npm run build`, `npm run typecheck`, `npm run lint`, all five `check:*` scripts, local production HTTP, browser and load checks, configured secret scan and Git diff review.
- **Results** — Build, lint, typecheck, schema, domain checks and isolated workflows passed. Resolved simultaneous weekly insert deadlock. Five retests allocated each job once. Dashboard 100-client errors went from 15/100 to 0/300. Final p95 was 2.377 s at 50 and 4.566 s at 100. Temporary schemas and fixtures removed.
- **Limitations** — Release held. See QA.md for capacity, compatibility, retention and external operations checks. Local build included the independent SMTP validator edit. That edit and the OpenCode handoff stay outside this commit. No deployment.
- **Git checkpoint** — `fix: integrate student dashboard and stabilize weekly scheduling with phase 13 QA`.

## Pre-release additions · 15 December 2026

- **Scope** — Theme tokens, shared theme controls, auth and workspace layouts, team redirects and mail configuration, one-click confirmation, lesson quiz controls, curriculum and assessment seeds. Updated §15, README and the placeholder environment file.
- **Decisions** — Use the device preference until a browser choice is saved. Keep mail credentials on one HTTPS staging host with a shared staging database. Require explicit opt-in for local test mail capture. Keep the existing single-use expiry, login checks and competency rules.
- **Checks** — Ran both seeds on fresh and upgraded disposable schemas and on local Prepify. Confirmed 69 five-question quizzes, 345 questions and 70 external problems. Repeat seeding left counts and audit history unchanged. An existing saved answer and a customized quiz survived. Five distinct questions scored 5/5, explanations stayed hidden before submission and the mock retained 30 questions.
- **Verification** — Browser tested theme persistence, the lesson quiz and one-click confirmation through a loopback TLS mail sink. Expired and replayed tokens failed. Unverified login was denied and confirmed login succeeded. Validated redirect destinations and rejected malformed team origins. An initial seed syntax error was corrected. Final build, typecheck, lint, operations, roadmap and competency checks passed.
- **Limitations** — No live deployment, external email delivery or remote link availability test. The earlier QA report describes the Phase 13 baseline. The capacity and release checks remain open.
- **Git checkpoint** — `feat: add dark mode, hosted email verification setup and expanded topic practice`.
