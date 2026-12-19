# ExamOps — Admin Panel Spec

## Auth
Admins are regular Auth.js users on an email allowlist. There is no admin password and no separate admin login page.
- `ADMIN_EMAILS` env var: comma-separated, case-insensitive. Empty or missing means nobody is an admin.
- A user is an admin only if they are signed in, their email is in `ADMIN_EMAILS`, **and** they have a Google account linked (signed in with Google at least once). An allowlisted email that has only signed in with GitHub is not an admin.
- Middleware (edge, no DB) turns away `/admin/*` and `/api/admin/*` requests that have no session cookie: pages redirect to `/login?callbackUrl=...`, API routes get 401. A cookie alone proves nothing.
- The real check runs in the Node.js runtime: every admin page calls `requireAdminPage()` and every admin API handler calls `requireAdminApi()` (`src/lib/admin-auth.ts`). Signed-out users are sent to `/login` (pages) or get 401 (API); signed-in non-admins are sent to `/` (pages) or get 403 (API).

## Pages
- `/admin` — dashboard: list all certifications with question counts, links to "Add question" and "Bulk upload".
- `/admin/questions/new` — form: certSlug, domain, question text, dynamic option list with checkboxes marking correct answer(s), explanation, detailedExplanation, difficulty (EASY/MEDIUM/HARD). Submits to the API below.
- `/admin/questions/bulk` — paste-JSON or upload-.json-file textarea, submits array to the bulk API below.

## API
- `POST /api/admin/questions` — single question, Zod-validated: `{ certSlug, domain, text, options: string[], correctAnswers: string[], explanation, detailedExplanation, difficulty }`. Looks up cert by slug, 400 if unknown, creates via Prisma.
- `POST /api/admin/questions/bulk` — same shape, array. Validate all before inserting any (all-or-nothing), use `createMany`, return count created.

## Constraints
- Match the existing `Question` model in `prisma/schema.prisma` exactly — don't alter the schema for this feature.
- Use existing shadcn components already in the project (Button, Card, Input, Textarea) — add any missing ones via `npx shadcn add`.
- No file storage/S3 needed — bulk upload reads the JSON client-side and posts it as a request body.

## Verification (do this yourself before reporting back)
Using Playwright against the local dev server:
1. With your email in `ADMIN_EMAILS`, sign in with Google and confirm `/admin` loads. Signed in with a non-allowlisted account, confirm `/admin` redirects to `/` and `/api/admin/*` returns 403.
2. Add one question via `/admin/questions/new`, confirm it appears in the DB and the dashboard's count updates.
3. Bulk upload a small 2-question JSON array, confirm both are created.
4. Hit `/admin` with no session cookie, confirm redirect to `/login`; hit `/api/admin/questions` with no session cookie, confirm 401.
5. Screenshot the dashboard and the new-question form.

Report back with a summary and screenshots, same format as your last few updates.