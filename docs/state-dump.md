# ExamOps — State Dump
Generated 2026-08-23.

## 1. Stack
Next.js 14.2.35 (App Router), React 18, TS 5, Node v24.15.0 (no `.nvmrc`). Deploy: Vercel (`prisma generate && prisma migrate deploy && next build`; `.vercelignore` excludes `.env*` so local env doesn't shadow Vercel's `DATABASE_URL`). Auth: `next-auth@5.0.0-beta.31` + `@auth/prisma-adapter`. DB: `@prisma/client` 5.22, Postgres + pgvector. Payments: none in deps. Styling: Tailwind 4.3.2 (CSS-first), `@tailwindcss/typography`, `tw-animate-css`, `shadcn`/`@base-ui/react`, `lucide-react`. Validation: `zod` 3.25. AI: `@google/genai` 2.13 (offline generation only). Misc: `@tsparticles/*`, `next-themes`, `react-markdown`+`remark-gfm`.

## 2. Prisma models
- **User**: email(unique), emailVerified, name, image, plan(FREE|PRO), currentStreak, longestStreak, lastActiveAt → most tables below. Account/Session/VerificationToken: standard Auth.js tables.
- **Certification**: vendor, name, slug(unique), description, logoSlug, brandColor, passingScore, examDurationMinutes(90), examQuestionCount(65), domainWeights(Json) → Question/PracticeSet/Flashcard/StudyNote/Resource/ExamAttempt/StudyPlan/DiagnosticResult/RoadmapGeneration.
- **PracticeSet**: certId, number, name, description; unique(certId,number) → Question[].
- **Question**: certId, practiceSetId?, domain, text, options(Json[]), correctAnswers(String[], >1=multi-select), explanation, detailedExplanation, difficulty enum; idx(certId,domain).
- **ExamAttempt**: userId, certId, startedAt, completedAt?, score?, domainBreakdown(Json); idx(userId,certId).
- **Flashcard**: certId, domain, front, back → **FlashcardProgress**: userId, flashcardId, easeFactor(SM-2), intervalDays, nextReviewAt; unique(userId,flashcardId).
- **StudyNote**: certId, domain, title, contentMd. **Resource**: certId, title, url, type.
- **Subscription**: userId(unique), stripeCustomerId?, plan, status("inactive"), renewsAt? — unused.
- **Bookmark**: userId, itemType, itemId. **DailyActivity**: userId, date, questionsAnswered, minutesStudied; unique(userId,date) — streak source of truth (User fields are a cache).
- **StudyPlan/DiagnosticResult/RoadmapGeneration**: userId, certId, + planJson / (domain,score) / planJson.
- **QuickQuestion**: userId, contextType, contextId?(polymorphic, no FK), questionText, answerText.
- **ContentEmbedding**: contentType, contentId, embedding(`vector(1536)`), updatedAt; unique(contentType,contentId) — needs pgvector.

## 3. Routes (`src/app`)
Marketing: `page.tsx` landing; `about|faq|contact|privacy|terms` static pages; `certs/page.tsx` catalog/search; `certs/[slug]/page.tsx` cert detail; `certs/[slug]/roadmap/page.tsx` AI roadmap; `certs/[slug]/notes/[noteId]/page.tsx` note reader; `roadmaps/page.tsx` role catalog; `roadmaps/[role]/page.tsx` role detail; `pricing`, `login` (OAuth); `layout.tsx` nav+footer shell. (loading.tsx skeletons omitted.)
App: `dashboard/page.tsx`(+layout) streak/attempts/plan; `dashboard/settings/page.tsx` shows plan; `practice/page.tsx` sets list; `practice/[setId]/page.tsx` exam runner.
Admin: `admin/page.tsx`(+layout) cert list; `admin/login/page.tsx` password login; `admin/certs/[slug]/page.tsx` sets; `.../sets/[setId]/assign/page.tsx` assign questions; `admin/questions/new|bulk/page.tsx` single/bulk question import.
API: `api/auth/[...nextauth]` Auth.js; `api/admin/login` checks ADMIN_PASSWORD; `api/admin/questions(/bulk)` create question(s); `api/admin/practice-sets(/[id]/assign)` create/attach; `actions/exam.ts` records attempt; `robots.ts`/`sitemap.ts`/`opengraph-image.tsx` SEO. No results route — renders inline via `practice-exam-summary.tsx`.

## 4. Design system
Tailwind v4, CSS-first (`globals.css`, no JS config). `@theme inline` maps oklch vars (`--background`, `--primary`, `--chart-1..5`, `--sidebar-*`, `--brand`) to tokens. Light/dark palettes; `--brand` (indigo `oklch(0.585 0.233 277.117)`) drives `--ring`/accents. `--radius: 0.625rem`. Dark mode via `next-themes`. Fonts: Geist Sans + Geist Mono, self-hosted woff (`next/font/local`).
UI (`src/components/ui/`): 12 shadcn primitives (button/card/input/checkbox/dropdown-menu/sheet/etc). Feature: practice-exam(+header/navigator/review/summary), empty-state, theme-toggle, particle-background, vendor-badge/logo. Marketing: nav(-shell)/footer/cert-filter-chips/pricing-tiers/sample-question-preview/user-menu. Admin: assign-questions-form/create-practice-set-form.

## 5. Key screens
- **Landing**: `(marketing)/page.tsx`, 326 lines — hero/feature grid/sample question/pricing teaser/particles.
- **Cert detail**: `(marketing)/certs/[slug]/page.tsx`, 243 lines — header/brand color/domain weights/sets/notes/resources.
- **Practice exam runner**: `practice/[setId]/page.tsx` (50 lines, server fetch) + `practice-exam.tsx` (client, ~600 lines) — navigator/timer/flag/shortcuts/submit/review modes.
- **Results**: `practice-exam-summary.tsx`, rendered inline post-completion — no dedicated route.
- **Dashboard**: `dashboard/page.tsx`, 177 lines — streak/recent attempts/plan badge.
- **Admin**: `admin/page.tsx` (59 lines, cert list) + `admin/certs/[slug]/page.tsx` (78 lines, sets/counts).

## 6. Auth
Auth.js v5 (`src/lib/auth.ts`), PrismaAdapter, `session: { strategy: "database" }`. Providers: Google + GitHub, registered only if their env ID/secret pair is set. User-route check: `src/lib/require-auth.ts` (`requireAuth()`, redirects `/login`), used by `dashboard/layout.tsx`.
Admin auth is separate: `ADMIN_PASSWORD` checked in `api/admin/login/route.ts`; cookie `admin_session` set to the raw password value. Enforced in `src/middleware.ts` (`/admin/:path*`, `/api/admin/:path*`) via string compare — no DB call, since Edge middleware can't open raw TCP for the database-session strategy.

## 7. Billing
No provider — no Stripe/payments dependency, webhook, or checkout flow. `Subscription`/`User.plan` exist in schema but nothing writes to them beyond `FREE` default. Entitlement check: **none** — no code gates exam access on plan; settings page only displays `session.user.plan`. Answers sent to client unpurchased: **yes** — `practice/[setId]/page.tsx` fetches `correctAnswers` server-side and passes the full answer key into the client `PracticeExam` component regardless of sign-in or plan.

## 8. Content pipeline
Questions live in Postgres (`questions`), authored via admin forms or generated offline via `scripts/generate-questions/generate.ts` (`npm run generate-questions`, `@google/genai`, `gemini-flash-latest`). Cert-driven mode auto-plans domains from `Certification.domainWeights` (`cert-plan.ts`); single-domain mode takes `--domain`/`--count`/`--source`. `--dry-run` writes JSON to `output/` instead of the DB. Validation (`validate.ts`): zod min-length checks, 2-6 options, 1-3 correct answers, plus Jaccard duplicate-similarity (0.7 threshold) and answer-position skew checks. Non-dry-run batches insert via Prisma directly; dry-run output is reviewed then imported via admin bulk UI.

## 9. Data (live, read 2026-08-23)
Certifications: 3 — `aws-cloud-practitioner` (390 questions), `az-900` (0), `associate-cloud-engineer` (0). Users: 2. ExamAttempts: 2. Subscriptions: 0.

## 10. Open items
- No entitlement system despite `Subscription`/`Plan` scaffolding; full answer key ships to any visitor with a practice-set URL (§7).
- Admin cookie stores the raw `ADMIN_PASSWORD` value, not a signed token.
- `az-900`, `associate-cloud-engineer` have zero questions — placeholders.
- No automated test suite (no jest/vitest config, no `*.test.*` files).
- `docs/auth-spec.md:228` calls settings "TODO for now" — stale, page exists.
- `next.config.mjs` is an empty default (no image domains/redirects/headers).
- `docs/` has several spec files not diffed against code this pass.

## 11. Last 10 commits (full history)
```text
634224b Shuffle question and option order per exam attempt
977c8c7 Make question generation cert-driven, add --dry-run
1cf3e76 Add @google/genai dependency and generate-questions script
65d67f1 Add .vercelignore to stop local .env from shadowing Vercel's DATABASE_URL on CLI deploys
6210378 Add examDurationMinutes and examQuestionCount to Certification, wire practice exam timer to DB field
215bd8e Source-first question generation + multi-cert support + overlap warning
7df78fa Polish sweep: hover glows, cert hero tints, skeletons, focus states
9e78685 Practice exam UI v2: navigator, timer, modes, review, per-domain summary
2d43340 Design system: brand colors, light mode, real vendor logos, larger type
eb76962 ExamOps baseline: admin panel, homepage v1/v2, cert detail + addendum, auth, deployment config
```
