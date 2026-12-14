# Prepify

Prepify requires a verified email and an active account. Students use `/` and administrators use `/admin`. The database probe at `/api/health` remains public.

Use the moon or sun in the header to change appearance. Prepify starts with the device preference and saves a manual choice in this browser. For shared email delivery see [Team email setup](#team-email-setup).

## Student workspace

After sign-in, students without a completed profile go to `/onboarding`. Save your name, institution, branch or discipline, optional degree and graduation year. The next visit resumes at goal selection. Choose Service-based SDE, Product-based SDE or Core/Analyst to finish setup.

The dashboard shows your saved details, goal, latest coding scores and priority gaps. Use `/profile` to edit your details or `/goal` to compare targets and change your goal. Each distinct selection records an evaluation request.

When upgrading from Phase 2.1 through Phase 6, run `npm run db:deploy`, reapply `prisma/runtime-grants.sql` as database owner, then run `npm run prisma:generate`, `npm run db:seed-learning`, `npm run db:seed-assessments` and `npm run db:seed-interviews` in order. Restart Next.js. The migrations include the three initial tiers and preserve access for existing administrators.

For a Phase 7 through 11 upgrade, run `npm run db:deploy`, reapply `prisma/runtime-grants.sql` as database owner, run `npm run prisma:generate` and restart Next.js.

### Scheduled jobs, notifications and resource review

Configure a dedicated `JOB_SECRET` and an external one-minute trigger for weekly sync, evaluation and retries. See [operations and scheduler setup](docs/OPERATIONS.md) before using `npm run jobs:tick`. Scheduling stays disabled without a trigger. Only authorized, configured platform feeds are scheduled. Full-access admins use `/admin/jobs` for settings, job history, manual sync and evaluation, retries and student messages.

Students use `/notifications` for in-app updates and `/submissions` for links, notes and UTF-8 text files. Content reviewers use `/admin/reviews` to approve, request changes or reject. Only approval adds a reading to the shared library. Run `npm run check:operations` to verify weekly boundaries, retry rules and input validation.

### Personal roadmap

Open `/roadmap` for the next unlocked step, priorities, lessons, external practice and earlier versions. The dashboard summarizes progress. Only measured coding shortfalls generate recommendations from the published DSA curriculum. Each step includes the lessons and practice relevant to your gaps. Learn and Roadmap share manual completion marks. A revised task may need another review. Select **Why this version?** to see changes.

Run `npm run check:roadmap` for synthetic checks. See [roadmap rules and examples](docs/ROADMAP.md) for matching, prerequisites and versioning.

### Placement benchmarks and skill gaps

Use `/gaps` to compare saved scores with the selected goal and review earlier comparisons. The largest positive difference takes priority. Missing scores remain unavailable. Changing the goal reuses the same competency snapshot. Full-access administrators manage tier availability and publish provisional references at `/admin/benchmarks`. A published version applies on the next evaluation or visit to the dashboard or gap report. Run `npm run check:gaps` for synthetic checks. See [benchmark rules and limitations](docs/BENCHMARKS.md).

### Coding competency

Open `/competency` to review the four dimensions, evidence, applied weights and previous evaluations. Choose **Recalculate** for existing Phase 8 activity, a new UTC day or a new configuration. Imports, disconnections and restorations update scores automatically. An unchanged evaluation on the same UTC day reuses the latest snapshot. Insufficient evidence leaves the affected dimension unavailable.

Full-access admins can publish a new version with a rationale at `/admin/scoring`. Previous results retain their original settings. See [scoring rules and limitations](docs/COMPETENCY.md) and run `npm run check:competency` to reproduce the synthetic checks.

### Coding activity

[Coding activity](http://localhost:3000/coding) accepts LeetCode, CodeChef, HackerRank and GeeksforGeeks handles and profile links. Import your own permitted activity in [Prepify JSON format](docs/CODING_ACTIVITY.md). This is file-only by default. Live sync requires an authorized feed for each platform. Connecting a profile does not verify ownership. Disconnecting hides and retains history for reconnection. Audit administrators can review [platform monitoring](http://localhost:3000/admin/coding).

### Learning

Open [Learn](http://localhost:3000/learn) for DSA, DBMS, Operating Systems and Computer Networks. The starter curriculum includes 45 short lessons with ungraded self-checks. The [library](http://localhost:3000/library) supports search, subject, topic, type, problem difficulty and private bookmarks. External resources may change or require a separate account.

You can preview a topic before finishing its prerequisites. Completion requires the full prerequisite chain. Finish every published subtopic to complete a topic. In a links-only topic, finish all published links. The next suggestion follows the first eligible unfinished topic in course order. Manual checkmarks never verify solves or change competency.

### Aptitude and assessments

[Aptitude](http://localhost:3000/learn/aptitude) adds 24 topics across quantitative aptitude, logical reasoning and verbal ability. Each of 69 starter topics offers a five-question quiz, timed at ten minutes or untimed. Launch or resume from Learn or [Assessments](http://localhost:3000/assessments). The 45-minute mixed mock draws 30 questions. Repeated attempts can contain familiar questions.

To upgrade an existing Phase 13 installation, run `npm run db:seed-learning` and then `npm run db:seed-assessments` once as the database owner. The starter set now includes 345 questions and 70 external DSA problems. Stable IDs preserve edited content. Only untouched starter quizzes with enough published questions expand. Open attempts retain their original question set and timer. New problems may refresh roadmap tasks.

Answers save on selection. Wait for the saved count before leaving. Resume from the dashboard or [history](http://localhost:3000/assessments/history). Each student has one open attempt per assessment. A timer continues across reloads and breaks. The server rejects late answers and scores the last saved responses at expiry on the next request. Only finalized attempts show explanations. Scores count correct answers across all questions, while accuracy uses answered questions only. Elapsed time includes breaks. Revision links flag missed or skipped questions. Assessments do not update coding competency or manual learning progress.

### Interviews and resumes

[Interview preparation](http://localhost:3000/interviews) includes 24 starter questions in 12 categories. Filter by difficulty, category, bookmark or preparation status. Use the answer guides for practice. Prepared and revised questions count toward personal progress. A new revision flags previously studied material for review and preserves bookmarks. This is self-reported practice without scoring.

[My resumes](http://localhost:3000/resumes) accepts PDFs up to 10 MB (10,485,760 bytes) with a label and an optional target role. Each upload receives a new version number. Rename, download or delete a version independently. Deletion clears the file, label, role and size in the live database, retaining an owner-linked version record and dates. Only the owning student can access these records through the app.

#### Storage and recovery

- The private MySQL `ResumeVersion` table stores the PDF and metadata together. No filesystem mount or extra environment variable is needed. Size MySQL packet limits for binary uploads and backups. Allow multipart requests of at least 10,502,144 bytes at the hosting layer. The endpoint checks recent uploads and returns HTTP 429 after ten in one minute per student.
- The server checks extension, MIME type, size, PDF header, cross-reference framing and end marker. Downloads are attachments with generated names. These checks do not provide malware scanning or guarantee every PDF variant is readable. Review [OWASP upload guidance](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) before deployment.
- Treat the database, transaction logs and backups as private documents. Restrict access and encrypt storage and backups. Include binary data in consistent backups, for example with `mysqldump --single-transaction --hex-blob`. Keep dumps outside the repository. Restore into an isolated database, verify owner-only downloads and byte integrity, and reconcile deletions since the backup before reopening access. Older copies may retain deleted files until backup retention expires.

## Administration

Use the one-time bootstrap instructions under Authentication, verify the address and sign in at the configured app origin. The [admin overview](http://localhost:3000/admin) shows live counts and links for authorized sections. The first administrator has all four permissions.

| Permission | Scope |
| --- | --- |
| Manage student accounts | Search and filter students, disable accounts and restore access |
| Manage subjects and curriculum | Manage subjects, units, topic prerequisites, lessons, links, questions, quizzes, mocks and the [interview bank](http://localhost:3000/admin/interviews) |
| Read audit history | Inspect changes, actors, targets, record IDs and UTC timestamps |
| Manage administrators and permissions | Full access, including administrator status, promotion, demotion and delegation |

In **Accounts**, choose **Manage access** on another verified, active account. Choose the administrator role and grant only the required permissions. Full access includes all other permissions. Delegated student managers cannot see or change administrator accounts. No administrator can change their own role, grants or status. Changes to access end the affected user's sessions. If a record has changed since the page loaded, refresh before retrying.

In [Content](http://localhost:3000/admin/content), open a subject to manage its curriculum. Publish the unit, topic and at least one item to make it visible. Keep prerequisites published so dependent topics can be completed. Changing lesson content or a link starts a new revision and retains bookmarks. Archiving hides content and preserves history. The application database user has insert and read access to the audit log only.

Use the [assessment bank](http://localhost:3000/admin/assessments) to publish three-choice questions and configure quizzes or mocks. Categories follow the curriculum. Select one topic for a quiz or combine topics for a timed mock. Each distribution row specifies a distinct topic, count and optional difficulty. Limits are 100 questions and 300 minutes. Publish enough matching questions before starting. New attempts sample without replacement and preserve the selected question revisions, choices and grading rules.

## Prerequisites

Use Node.js 24 LTS with npm, Git and a running [MySQL 8 server](https://dev.mysql.com/downloads/mysql/8.4.html) with the MySQL client. Run commands from the repository root. The lockfile pins Next.js 16, React 19, Tailwind CSS 4 and Prisma 7.

## Set up a local database

Connect as a local administrator with `mysql -u root -p`. Replace each password marker with a different random password. For existing Phase 1 setups, keep the database and application user and add only the migration user and its grant.

```sql
SELECT VERSION(), @@port, @@datadir, @@caching_sha2_password_public_key_path;
CREATE DATABASE prepify CHARACTER SET utf8mb4;
CREATE USER 'prepify'@'127.0.0.1' IDENTIFIED BY 'REPLACE_ME';
GRANT SELECT ON prepify.* TO 'prepify'@'127.0.0.1';
CREATE USER 'prepify_migrate'@'127.0.0.1' IDENTIFIED BY 'REPLACE_ME';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, DROP, INDEX, REFERENCES ON prepify.* TO 'prepify_migrate'@'127.0.0.1';
```

Use the server’s public key for local MySQL 8 password authentication. Resolve a relative public key path against the data directory returned above. If necessary, have the administrator copy only `public_key.pem` to a readable location. Keep the private key in MySQL's data directory.

## Configure and run

1. Copy `.env.example` to `.env` using `Copy-Item .env.example .env` in PowerShell or `cp .env.example .env` in a POSIX shell. Preserve an existing configured file.
2. Set `DATABASE_URL` to the MySQL URL with the actual password, port and database. Percent-encode special characters in credentials. URL query parameters are unsupported. Uncomment `MYSQL_PUBLIC_KEY_PATH` and set its absolute path using forward slashes for local caching SHA-2 authentication. Remote hosts use TLS with certificate verification.
3. Generate `BETTER_AUTH_SECRET` with `node -p "require('node:crypto').randomBytes(32).toString('hex')"`. Store the output only in `.env`. Set `APP_URL` to the exact browser origin without a trailing slash. Use HTTPS in production.
4. Create a separate ignored `.env.migrate` with just `MIGRATION_DATABASE_URL` using the migration account and the same database. See the commented example at the end of `.env.example`. Keep this file off the web server in production.
5. Install dependencies and apply migrations. As the database owner, run `SOURCE prisma/runtime-grants.sql` in the MySQL client from the project root after deployment, before starting the app. Adjust names in the SQL if using a different host or database.

```sh
npm ci
npm run db:deploy
# Apply the runtime grants in the MySQL client here.
npm run prisma:generate
npm run db:seed-learning
npm run db:seed-assessments
npm run db:seed-interviews
npm run dev
```

Open [the workspace](http://localhost:3000) and [the database probe](http://localhost:3000/api/health). The probe runs an uncached `SELECT 1`. HTTP 200 with `{"database":"connected"}` confirms connectivity. HTTP 503 with `{"database":"unavailable"}` means the query failed. Check the server, port, database grants, credentials and public key path. Restart Next.js after changing database settings to refresh its connection pool.

Next.js validates configuration before development, type generation, builds and startup. Missing settings produce an error naming the variables. Keep secrets out of Git and client code.

## Authentication

Use [registration](http://localhost:3000/register) to create a student with a name, email and password of 12–128 characters. Opening the latest email link in a visible browser with JavaScript confirms the address automatically. Only open links for accounts you created. Each link works once within 30 minutes. Then [sign in](http://localhost:3000/login).

For an existing unverified account, a new administrator or an expired link, [request a new verification email](http://localhost:3000/resend-verification). A new link replaces the previous one. Resends are limited to three requests per minute per client IP or shared bucket. Better Auth manages password hashing and seven-day database sessions. Protected pages check current verification, role and status. Confirmation clears earlier sessions and requires a fresh sign-in.

To provision the first administrator, supply `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` through a trusted terminal session or secret manager. Run `npm run admin:bootstrap`, then clear these variables. Use a new email you control. The command creates one account and an audit entry in a transaction. It refuses existing users and a second administrator. There are no default credentials.

### Team email setup

1. Deploy one Prepify instance with HTTPS and a dedicated staging MySQL database. Use the normal installation steps and apply migrations, grants and seeds centrally. On the host set `APP_URL` to its actual HTTPS origin without a trailing slash, `SMTP_URL` to an authenticated `smtps://` URL and `SMTP_FROM` to the approved sender. Keep `TEAM_AUTH_ORIGIN` and `DEV_MAIL_CAPTURE` unset there. Use a stable host secret and keep all credentials outside Git.
2. Teammates who only need the app can use the hosted URL directly. For trusted developers running a clone, configure a separate restricted runtime login for the **same staging database**, a fresh local `BETTER_AUTH_SECRET`, `APP_URL=http://localhost:3000` and `TEAM_AUTH_ORIGIN=https://your-staging-host.example` with your real hostname. Omit SMTP and capture settings locally. Set these before starting dev or building, then restart or rebuild if changed. Do not distribute migration credentials or connect development clones to production data.
3. Open Register on the clone. Registration, resend and password recovery forms open on the trusted host. Confirm the hostname before entering credentials. The host sends mail and handles the link even when the clone is offline. After verification, return to the clone and sign in locally. Each origin has its own session. Separate local databases cannot see the hosted verification flag.
4. Test delivery to a controlled mailbox. Open the link on another device, check sign-in, then confirm replay fails. Keep link tracking off so links retain the fragment after `#`. A mail scanner running JavaScript in a visible browser may consume a one-click link. Request a fresh link if necessary.

For standalone delivery, configure SMTP on the instance where users register. Links to localhost only work on that computer. For offline tests only, set `DEV_MAIL_CAPTURE=true` in development instead of SMTP and the team origin. Captured messages in ignored `private/mail/` contain sensitive links. Remove them after testing. Without delivery configured, mail-dependent API requests return HTTP 503. Delivery runs after the response. Check server logs for failures. Reset links expire after 15 minutes. Reset revokes earlier sessions and preserves the verification requirement.

Rate limits use MySQL. Without a trusted client IP, requests share a per-path limit. For production, configure `TRUSTED_IP_HEADER` only behind a proxy that overwrites it and blocks direct origin access. Never expose the development server publicly.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run db:deploy` | Apply committed migrations with the CLI account |
| `npm run db:seed-learning` | Install missing courses and add new DSA problem links without overwriting edits. |
| `npm run db:seed-assessments` | Install aptitude and the assessment bank after the learning seed, then expand eligible starter quizzes. |
| `npm run db:seed-interviews` | Install missing starter interview questions. Existing revisions and publication choices are preserved. |
| `npm run check:coding` | Exercise synthetic adapter and feed checks without network or database access. |
| `npm run admin:bootstrap` | Create the first administrator once |
| `npm run lint` | Run ESLint with zero warnings allowed |
| `npm run typecheck` | Generate route types and check strict TypeScript |
| `npx prisma validate` | Validate the schema |
| `npm run prisma:generate` | Regenerate the client after schema edits |
| `npm run build` | Generate Prisma Client and build for production |
| `npm start` | Serve a completed build after stopping dev on the same port |

## Structure

- `src/app` contains the root layout, theme tokens, health handler and marketing, auth, student and admin route groups. Route groups provide structure only. They grant no access rights.
- `src/components` contains the responsive shell, feedback states and locally owned shadcn/ui component source. `components.json` configures aliases and style. Inter is bundled locally. Sonner handles retry notices.
- `src/lib` holds shared helpers. `src/validation` holds Zod schemas. `src/server` owns environment access, the Prisma singleton, services and repositories.
- `prisma/schema.prisma` defines the MySQL provider and generator. The MariaDB connector comes through `@prisma/adapter-mariadb`. Generated files under `src/generated/prisma` stay untracked.

## Integration checks

See the [Phase 13 QA matrix and release blockers](docs/QA.md) for the isolated test setup, commands and dashboard load results. Run migrations before starting this version. Students with a saved profile can request or withdraw account deletion under My profile. Staff with student management access can filter Accounts by deletion requests. Requests require manual review and leave the account active.

Dashboard practice dates are reported separately from current lesson checkmarks over seven UTC days. A seven-day update warning concerns import freshness only. Score changes compare consecutive snapshots using the same scoring configuration.

See the [master plan](PREPIFY_MASTER_PLAN.md), [contributor rules](AGENTS.md) and [development log](docs/DEVELOPMENT_LOG.md).
