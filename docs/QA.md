# Phase 13 verification · 14 December 2026

## Acceptance matrix

The expected results below were recorded before executing Phase 13 checks. Q, W and S correspond in order to master plan §§9.1, 9.2 and 9.3.

| ID | Expected result | Outcome and evidence |
| --- | --- | --- |
| Q1 | Production build generates all protected and public routes. | Pass after type fixes. Production routes generated with the separate local SMTP validator edit present. |
| Q2 | Strict typecheck succeeds. | Pass. Strict Next type generation and TypeScript completed. |
| Q3 | Lint finishes without warnings. | Pass. ESLint with zero warnings allowed. |
| Q4 | Fresh deployment and upgrade retain data. Seeds repeat without duplicates and runtime grants stay restricted. | Pass locally. All 13 migrations applied from empty. Local 12 → 13 added one nullable field without table replacement. Repeat deploy and all three seeds preserved fixture counts. See grants below. |
| Q5 | No configured secrets in tracked files or client bundles. | Pass for configured values. No matches in tracked files or 43 static assets. No tracked private or local env files. |
| Q6 | Exercise real UI controls and integrated server workflows with disposable accounts. | Pass for sampled UI and server paths. Browser login, menu, profile request and withdrawal. W1–W20 use production HTTP and DB assertions. |
| Q7 | Inspect desktop, tablet, mobile, keyboard, loading, empty and recoverable error states. | Partial. Three widths and keyboard passed. Empty dashboard, validation alert and recovery checked. Loading and page retry reviewed in source only. |
| Q8 | Session, role, permission, origin and ownership checks hold on the server. | Pass for tested boundaries. See W10–W15 and W19. |
| W1 | Register, require confirmation, consume the link once, sign in and finish onboarding. | Pass with loopback TLS mail. Signup 200, unconfirmed login 403, confirmation 204, replay 400, then login and both setup steps 200. |
| W2 | Persist a goal change without changing the underlying score. | Pass. Product → service reused the exact competency ID and changed benchmark and plan. |
| W3 | Connect a supported practice profile and display actual status. | Pass with fixtures. LeetCode connected with SUCCESS and 30 records. CodeChef without a configured feed remained visible. Nine-day-old sync showed a stale notice. |
| W4 | Normalize authorized activity with original provenance. | Pass. All 30 snapshot records preserved LeetCode and FEED provenance. |
| W5 | Repeated records count once. Missing attributes remain unavailable. | Pass. Import replay kept six events. Duplicate attempts left scores unchanged. See S7. |
| W6 | Scores are explainable and insufficient evidence remains unknown. | Pass. Component contributions replayed to tolerance below. Minimum of 31 against 30 events withheld every score. |
| W7 | Compare the selected goal and show ranked, signed differences. | Pass. Dashboard showed Priority 1 after benchmark edit. Signed gaps, ties, unknowns and historical benchmark replay checked. |
| W8 | Place prerequisites first and withhold locked actions. | Pass. Diamond fixture ordered root, left, right, advanced. Premature search lesson completion returned 409. |
| W9 | Track manual DSA and core lesson progress separately. | Pass. Array and ER lesson marks returned 204 and showed one UTC day. Separate quiz and coding results remained visible. |
| W10 | Save a quiz and time-limit a mixed mock. | Pass. Saved and resumed untimed quiz. Mixed 30-question, five-subject mock required timing. Late save 409 preserved 30/30. |
| W11 | Withhold answers until finalization and preserve historical explanations. | Pass. Active response omitted key and explanation. Revising the bank before submission preserved original explanation and 1/1 result. Repeat submit succeeded. |
| W12 | Open aptitude material and persist private interview preparation. | Pass. Aptitude showed logical reasoning. PREPARED persisted for one account only. |
| W13 | Manage separate private PDF versions and remove deleted content. | Pass. Two sequential versions, exact no-store owner download, metadata edit, stale edit 409, deletion 204 then 404. Cleared bytes and one live version. Invalid PDF 415. |
| W14 | Keep drafts private and support editing, withdrawal and review history. | Pass. Draft absent from peer views. Edit, changes notice, resubmit and withdrawal verified. Peer edits returned 409. |
| W15 | Approve or reject exactly the reviewed version and publish only approvals. | Pass. Stale and repeated approval returned 409. Approved text appeared in library. Rejected text stayed hidden. |
| W16 | Re-evaluate new activity and recover interrupted jobs. | Pass. Six → 30 events after retry, new evidence and notices. Expired running job marked interrupted then succeeded after process restart. |
| W17 | Avoid duplicate plans. React to material revisions and goals. | Pass. Repeated dashboard reads retained version count. Goal switch increased it. Revision, prerequisite and unchanged-plan fixtures passed. |
| W18 | Audit authorized changes to content, scoring, benchmarks and operations. | Pass. Audit rows for question, moderation, schedule, message, job, scoring and benchmark mutations. See replay below. |
| W19 | Block foreign, disabled, anonymous and wrong-role access. | Pass. Anonymous 401, wrong role 403, foreign PDF and attempt 404, owner spoof 400, foreign origin 403. Disable and role change each invalidated an existing session. |
| W20 | Retain past activity and unrelated modules during provider failure. | Pass. Simulated 503 exhausted three attempts, preserved six events and last success. Learn remained available and authorized retry recovered. |
| S1 | Narrow high volume lowers breadth and prioritizes variety. | Pass. 60 single-topic solves yielded breadth 8.33 and breadth first. |
| S2 | Concentrated practice reduces consistency and calls for regular practice. | Pass. One-day cluster scored 41.5 consistency and prioritized regular practice. |
| S3 | Easy-only solves lower depth and prioritize challenging practice. | Pass. Easy-only depth 32.5 selected the hard fixture. |
| S4 | Balanced evidence yields four bounded scores and no work against met targets. | Pass. Balanced scores 88.5 / 100 / 65.5 / 100 met all service targets. No steps. |
| S5 | One populated platform gives equivalent results with other sources absent. | Pass. Three empty platforms left single-source scores and plan unchanged. |
| S6 | Stale dates remove consistency eligibility while retaining depth. | Pass. Forty-day-old activity gave unavailable consistency and retained depth 65.5. |
| S7 | Missing dates, topics or difficulty exclude corresponding dimensions and avoid invented gaps. | Pass. Missing dates and difficulty gave unavailable consistency and depth, no priorities. Missing topics withheld DSA and breadth. |
| S8 | Identical evidence yields equal scores and goal-dependent priorities. | Pass. Same scores as S4. Product target 80 yielded a 14.5 depth gap and challenging practice. |

## Performance protocol

Use an isolated production build and only synthetic data, with no live providers. Measure elapsed time through response body consumption, require the correct authenticated dashboard and report p50, p95, p99, throughput and errors. Warm the application before a stepped load test. Stop ramping at errors or sustained p95 above three seconds. Compare to the planning target of roughly 500 concurrent learners. Short runs cannot establish availability.

## Reproduction

Windows, i7-13700HX (24 logical CPUs), 15.73 GiB RAM. One local Next 16.5.1 production process, Node 25.6.1, Prisma 7.10.1, five pooled connections, MySQL 8.4.13 and load generator on the same machine. In-app Chromium browser. No hosted services. Timings vary with competing work on this host.

1. Follow the README with a disposable database, unique local owner and runtime accounts, random test secrets and loopback app URL. Keep provider tokens unset. Install the schema with the owner, grant SELECT and apply `prisma/runtime-grants.sql` with names adjusted. Run each seed twice. Check for 86 items, 70 papers, 69 questions and 24 interview questions. Repeat deploy. The normal local upgrade was separately tested from 12 migrations. The SQL only adds a nullable timestamp. No private rows were inspected.
2. Run the commands below. Start the production server with the runtime account only. Use a local SMTPS sink and trust its temporary certificate only in that test process. The local build included a pre-existing working-tree change to the SMTP protocol expression. Without that correction, omit SMTP for the build and treat W1 as blocked until the validator accepts SMTPS.
3. Use two verified learners with academic profiles, product goals and distinct sessions. Use a CONTENT administrator, verify schedule denial, then grant all four permissions in the fixture. Inspect the dashboard, accounts, assessments, reviews, benchmarks, scoring, jobs and audit routes. Repeat the matrix in each owner and peer context. For profile requests, check spoofed user ID 400, duplicate request and peer withdrawal 409, filtered queue membership, owner withdrawal and both audit events.
4. Exercise the login form with a blank password, correct it and submit with Enter. Check desktop 1366, tablet 768 and phone 375 px at 820 px high. Document width matched client width at each size. The mobile dialog focused Close. Keyboard activation opened My profile and completed request and withdrawal. Empty state used the newly onboarded account. Loading status and retry alert were inspected in source.
5. For the mock, save all 30 correct answers, move the test deadline into the past and attempt a late edit. For résumés compare bytes and headers, then check cleared fields on the deleted version. Use disposable data only. As the runtime identity, zero-row attempts to update audit and score history or delete users must be denied. All three were denied.
6. Stub the configured feed in the test process. Return six then 30 distinct solved problems, rotating easy/medium/hard and Array, Trees, Graphs, DP, Queue, Recursion over 14 days. Replay identical data, switch to HTTP 503, advance retry due dates and retry with 30 records. Use two simultaneous authenticated scheduler calls. Restart with a past-due RUNNING lease and trigger again. Keep the scheduler idle during load measurement.
7. Run the synthetic fixtures with the original v1 migration settings. S1–S8 use 14 December 2026 at noon UTC, with 30 solves by default. Score order is DSA, consistency, depth, breadth. These validate rules only. No empirical accuracy or placement outcome follows.
8. Compare configured secrets, database and mail URLs and their decoded passwords against tracked files and `.next/static` without printing values. Check Git ignores for env and private paths. Remove test processes, databases, accounts, keys and harness files when finished.

```sh
npm ci
npm run db:deploy
npm run db:seed-learning
npm run db:seed-assessments
npm run db:seed-interviews
npx prisma validate
npm run build
npm run typecheck
npm run lint
npm run check:coding
npm run check:competency
npm run check:gaps
npm run check:roadmap
npm run check:operations
npm run start -- --hostname 127.0.0.1 --port 3153
```

## Failures, changes and retests

- First build rejected a button variant and required a new field in roadmap fixtures. Used the existing ghost button and made the mark date optional. Build and strict typecheck passed.
- A mocked mail transport failed to capture a link. A second loopback production process with a TLS SMTP sink captured the message and completed W1. The résumé count assertion originally included a tombstone. The corrected test verifies erased bytes and exactly one active version.
- MySQL JSON round-trip changed an intermediate factor from 98.92857142857143 to 98.92857142857144. Require exact final scores and gap rows. Intermediate components matched to ten decimal places. Replayed stored v1 evidence and benchmark after publishing v2. Historical rows remained unchanged.
- A repeated concurrent trigger failed. InnoDB recorded duplicate insert contention on Job_slot_key. Lock the singleton schedule row during weekly slot selection and insert, then release before claiming or running jobs. On the final build, five fresh allocation rounds with three simultaneous triggers plus drain each yielded four slots and four runs for two eligible learners and two feed profiles. Earlier interrupted-run recovery and retry checks also passed.
- Initial 100-client wave had 15 Prisma transaction acquisition errors. Reused published lessons within the learner transaction, omitted notes, passed the selected gap directly to planning and matched acquisition wait to the five-second pool timeout. The dashboard retest below preceded the final scheduler-only change. No scheduler was active during either load test.

## Dashboard measurements

Call `measureDashboard(origin, provision)` from `scripts/dashboard-load.mjs` in a disposable setup script. The async callback takes the client index and returns `{email, cookie}` for a distinct verified learner. Create each with a completed profile, product goal selection, one current array lesson mark, one connected profile and the 30 events above. Assessment history starts empty for load clients. Use Better Auth testUtils in the isolated provisioning process only, calling `test.login({userId})` and taking the cookie request header in memory. The test database had the seeded catalog and the W18 v2 depth weights [0,100,0,0]. Never enable the test plugin on the app.

Warm each account once, then send synchronized waves with no think time. Count full HTML GETs only, excluding assets and browser rendering. Require owner email and four section labels, no redirect or streamed error marker. Timeout 15 seconds. Nearest-rank milliseconds for successes, successful responses per wall-clock second. Small samples make tail estimates approximate.

| Concurrent | Requests | Errors | p50 | p95 | p99 | Successes/s |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 15 | 0 | 31 | 40 | 40 | 31.74 |
| 5 | 15 | 0 | 95 | 103 | 103 | 52.25 |
| 10 | 30 | 0 | 178 | 181 | 182 | 56.13 |
| 25 | 75 | 0 | 964 | 1242 | 1243 | 27.63 |
| 50 | 150 | 0 | 2147 | 2377 | 2380 | 22.52 |
| 100 | 300 | 0 | 4327 | 4566 | 4584 | 22.02 |

## Release decision — hold

- **Capacity**. All three 100-client waves exceeded three seconds at p95. Stopped before 250 and 500. Profile transaction duration, query count, event history growth and pool saturation on intended hardware, then repeat the ramp and run a sustained mixed workload. Neither 500-user capacity nor 99.9% availability is established.
- **Operations**. Reconcile the separate SMTP validator edit before a clean-checkout mail test. Verify real delivery, trusted proxy IP forwarding (local rate limits used a shared bucket), authorized platform configurations, hosted scheduling, backup restoration and monitoring before release.
- **Privacy**. Request and cancellation work for students with a saved profile. Define retention, requester verification, handling of pre-profile accounts and an audited fulfillment procedure before launch. No automatic account erasure is implemented.
- **Compatibility**. Complete major-browser and assistive-technology testing, including a forced loading delay and page-level retry. External feeds and local SMTP simulations provide no assurance of third-party uptime. No deployment performed.
