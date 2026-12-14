# Prepify

Prepify requires a verified email and an active account. Students use `/` and administrators use `/admin`. The database probe at `/api/health` remains public.

## Student workspace

After sign-in, students without a completed profile go to `/onboarding`. Save your name, institution, branch or discipline, optional degree and graduation year. The next visit resumes at goal selection. Choose Service-based SDE, Product-based SDE or Core/Analyst to finish setup.

The dashboard shows your saved details and goal. Use `/profile` to edit your details or `/goal` to change your target. Each distinct selection records a pending evaluation request. Scores, benchmarks, gap calculations and recommendations depend on later phases. Unavailable dimensions have no numeric value.

When upgrading from Phase 2.1 or Phase 3, run `npm run db:deploy`, reapply `prisma/runtime-grants.sql` as database owner, then run `npm run prisma:generate` and restart Next.js. The migrations include the three initial tiers and preserve access for existing administrators.

## Administration

Use the one-time bootstrap instructions under Authentication, verify the address and sign in at the configured app origin. The [admin overview](http://localhost:3000/admin) shows live counts and links for authorized sections. The first administrator has all four permissions.

| Permission | Scope |
| --- | --- |
| Manage student accounts | Search and filter students, disable accounts and restore access |
| Manage subjects | Create, edit, archive and restore subjects in the internal catalog |
| Read audit history | Inspect changes, actors, targets, record IDs and UTC timestamps |
| Manage administrators and permissions | Full access, including administrator status, promotion, demotion and delegation |

In **Accounts**, choose **Manage access** on another verified, active account. Choose the administrator role and grant only the required permissions. Full access includes all other permissions. Delegated student managers cannot see or change administrator accounts. No administrator can change their own role, grants or status. Changes to access end the affected user's sessions. If a record has changed since the page loaded, refresh before retrying.

Subject changes stay in the admin catalog. Archiving retains the record and its history. Student-facing lessons, resources and progress are separate Phase 5 work. The application database user has insert and read access to the audit log only.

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
npm run dev
```

Open [the workspace](http://localhost:3000) and [the database probe](http://localhost:3000/api/health). The probe runs an uncached `SELECT 1`. HTTP 200 with `{"database":"connected"}` confirms connectivity. HTTP 503 with `{"database":"unavailable"}` means the query failed. Check the server, port, database grants, credentials and public key path. Restart Next.js after changing database settings to refresh its connection pool.

Next.js validates configuration before development, type generation, builds and startup. Missing settings produce an error naming the variables. Keep secrets out of Git and client code.

## Authentication

Use [registration](http://localhost:3000/register) to create a student with a name, email and password of 12–128 characters. Open the latest verification link, select **Confirm email address**, then [sign in](http://localhost:3000/login). Each link works once within 30 minutes. Opening the page alone leaves the link valid.

For an existing unverified account, a new administrator or an expired link, [request a new verification email](http://localhost:3000/resend-verification). A new link replaces the previous one. Resends are limited to three requests per minute per client IP or shared bucket. Better Auth manages password hashing and seven-day database sessions. Protected pages check current verification, role and status. Confirmation clears earlier sessions and requires a fresh sign-in.

To provision the first administrator, supply `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` through a trusted terminal session or secret manager. Run `npm run admin:bootstrap`, then clear these variables. Use a new email you control. The command creates one account and an audit entry in a transaction. It refuses existing users and a second administrator. There are no default credentials.

For verification and [password recovery](http://localhost:3000/forgot-password), set `SMTP_URL` to an authenticated `smtps://` URL and `SMTP_FROM` to the sender address. When both are omitted, development captures messages in ignored `private/mail/`. Open the newest matching text file and copy the entire link, including the fragment after `#`, into your browser. Treat these files as credentials and remove them after testing. In production, registration, resend and recovery requests return HTTP 503 if mail is unconfigured. Delivery runs after the response. Check server logs for delivery errors. Reset links expire after 15 minutes. A password reset revokes prior sessions and does not bypass verification.

Rate limits use MySQL. Without a trusted client IP, requests share a per-path limit. For production, configure `TRUSTED_IP_HEADER` only behind a proxy that overwrites it and blocks direct origin access. Never expose the development server publicly.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run db:deploy` | Apply committed migrations with the CLI account |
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

See the [master plan](PREPIFY_MASTER_PLAN.md), [contributor rules](AGENTS.md) and [development log](docs/DEVELOPMENT_LOG.md).
