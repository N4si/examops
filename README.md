# ExamOps

Certification practice exams: Next.js 14 (App Router), Prisma + Postgres (pgvector), Auth.js with Google and GitHub sign-in.

## Local setup

Prerequisites: Node.js 22+, npm, Docker.

1. **Install dependencies** (also runs `prisma generate`):

   ```bash
   npm ci
   ```

2. **Start Postgres** in Docker (pgvector image, published on host port **5433**):

   ```bash
   docker compose up -d
   ```

3. **Create your env file** and fill it in:

   ```bash
   cp .env.example .env
   ```

   - `DATABASE_URL=postgresql://examops:examops@localhost:5433/examops` (the local Docker database from `docker-compose.yml`)
   - `AUTH_SECRET`: generate with `openssl rand -base64 32`
   - `AUTH_URL=http://localhost:3000` and `NEXT_PUBLIC_SITE_URL=http://localhost:3000`
   - At least one OAuth provider to sign in (see below). `ADMIN_EMAILS` only if you need `/admin`.

   `.env` and `.env.local` are gitignored. Only `.env.example`, with empty values, is committed.

4. **Apply migrations** to the local database:

   ```bash
   npx prisma migrate dev
   ```

5. **Seed sample data** (sample certs and questions):

   ```bash
   npx prisma db seed
   ```

6. **Run the dev server** at http://localhost:3000:

   ```bash
   npm run dev
   ```

Before running any Prisma command, check that `DATABASE_URL` points at `localhost:5433` and not at a hosted database. Note that Next.js also loads `.env.local`, which takes precedence over `.env` for the app. `npx prisma migrate reset` wipes the database it targets.

## Sign-in (OAuth)

Sign-in uses Auth.js (next-auth v5) with Google and GitHub OAuth; there is no email/password login. You need at least one provider to sign in, and `/login` shows only the providers that are configured.

- **Google**: [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials → OAuth client ID (Web application). Redirect URI: `http://localhost:3000/api/auth/callback/google`. Set `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`.
- **GitHub**: [Developer settings](https://github.com/settings/developers) → New OAuth App. Callback URL: `http://localhost:3000/api/auth/callback/github`. Set `AUTH_GITHUB_ID` and `AUTH_GITHUB_SECRET`.

Signed-out visitors can browse practice sets, but checking answers in practice mode requires sign-in.

## Admin access

`/admin` is open to a signed-in user whose email is in `ADMIN_EMAILS` (comma-separated) **and** who has signed in with Google at least once. If `ADMIN_EMAILS` is empty, nobody is an admin. There is no admin password.

## Checks

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

CI (`.github/workflows/ci.yml`) runs the same steps on every pull request and push to `main`, with dummy `DATABASE_URL` and `AUTH_SECRET` values. The build must not need a database: pages that read the database are rendered per request (`export const dynamic = "force-dynamic"`).

## Question generation

`npm run generate-questions` drafts questions with Gemini (`GOOGLE_API_KEY`) and reads the database to check for duplicates, so run it against the local database. Generated output goes to `scripts/generate-questions/output/` and must be reviewed by a human before anything is imported. See `scripts/generate-questions/README.md`.
