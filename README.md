# Prepify

Phase 1 provides a Next.js App Router shell at `/` and a database probe at `/api/health`. The workspace is empty. There are no accounts, application tables or migrations yet.

## Prerequisites

Use Node.js 24 LTS with npm, Git and a running [MySQL 8 server](https://dev.mysql.com/downloads/mysql/8.4.html) with the MySQL client. Run commands from the repository root. The lockfile pins Next.js 16, React 19, Tailwind CSS 4 and Prisma 7.

## Set up a local database

Connect as a local administrator with `mysql -u root -p`. Replace the password marker below with a fresh random password before executing the SQL. Use a dedicated database and read-only application account for this phase.

```sql
SELECT VERSION(), @@port, @@datadir, @@caching_sha2_password_public_key_path;
CREATE DATABASE prepify CHARACTER SET utf8mb4;
CREATE USER 'prepify'@'127.0.0.1' IDENTIFIED BY 'REPLACE_ME';
GRANT SELECT ON prepify.* TO 'prepify'@'127.0.0.1';
```

Use the server’s public key for local MySQL 8 password authentication. Resolve a relative public key path against the data directory returned above. If necessary, have the administrator copy only `public_key.pem` to a readable location. Keep the private key in MySQL's data directory.

## Configure and run

1. Copy `.env.example` to `.env` using `Copy-Item .env.example .env` in PowerShell or `cp .env.example .env` in a POSIX shell. Preserve an existing configured file.
2. Set `DATABASE_URL` to the MySQL URL with the actual password, port and database. Percent-encode special characters in credentials. URL query parameters are unsupported. Uncomment `MYSQL_PUBLIC_KEY_PATH` and set its absolute path using forward slashes for local caching SHA-2 authentication. Remote hosts use TLS with certificate verification.
3. Generate a separate `BETTER_AUTH_SECRET` with `node -p "require('node:crypto').randomBytes(32).toString('hex')"`. Store the output only in `.env`. This reserves a secret for a later phase. Set `APP_URL` to the browser origin, usually `http://localhost:3000`, without a trailing slash.
4. Run the following commands. Installation generates the Prisma client. No migration or seed is required.

```sh
npm ci
npm run dev
```

Open [the workspace](http://localhost:3000) and [the database probe](http://localhost:3000/api/health). The probe runs an uncached `SELECT 1`. HTTP 200 with `{"database":"connected"}` confirms connectivity. HTTP 503 with `{"database":"unavailable"}` means the query failed. Check the server, port, database grants, credentials and public key path. Restart Next.js after changing database settings to refresh its connection pool.

Next.js validates configuration before development, type generation, builds and startup. Missing settings produce an error naming the variables. Keep secrets out of Git and client code.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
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
