# ExamOps UX Redesign (datapack section)

Source of truth for the ExamOps UX rethink.

- **Design canvas:** "ExamOps UX Rethink" (claude.ai artifact).
- **Status:** UX exploration only. Nothing is implemented, and nothing is approved for implementation yet.

## 0. Evidence base

**Facts (inspected):**
- **Live site:** examops.com, fetched on 8 Oct 2026.
- **GitHub:** github.com/N4si/examops `main` at commit 634224b. This is all routes under `src/app`, the marketing and practice components, `globals.css`, `prisma/schema.prisma`, the nav, the footer, pricing tiers and the vendor logos.

**Not inspected:**
- The local uncommitted work (roadmap pages, tsparticles, marketing and navigation changes).
- The server-side grading work (`src/lib/exam-grading.ts`, `src/app/actions/exam.ts` changes).

None of this is on GitHub. The UX findings below describe the GitHub version, and some may already differ locally.

**Constraints from the project handoff (9 Oct 2026):**
- The stack stays as is: Next.js 14, Prisma 5.22, Neon, Auth.js v5. Keep the migration history.
- No commits or pushes without explicit approval. Uncommitted local work must be preserved.
- `.env.local` may point at production Neon. Testing uses local Docker Postgres only.
- Grading is server-side. Correct answers are no longer in the initial page payload.
- Attempt integrity is limited: `checkPracticeAnswer` can be queried per question, and `startedAt` is client-supplied. The fix is a designed server-side attempt lifecycle, not a patch.
- `recordAttempt` daily-activity dates use server-local time but are stored as UTC. Fix this during the progress/readiness redesign only.

## 1. Decisions (proposed, pending your review)

- The certification is the container. Domains, topics, practice, mock exams, notes, mistakes and readiness live under `/certs/[slug]`.
- One cert URL serves visitors and learners. Signed out, it shows the exam guide and a free 10-question sampler. Signed in, it adds readiness, the next step and domain scores.
- Cert tabs are Overview, Practice, Notes and Mistakes. Mock exams are a mode inside Practice.
- **Global nav, signed in:** logo, Home, Certifications, search field (⌘K), cert switcher chip, avatar.
- **Global nav, signed out:** Certifications, Pricing, search, Sign in, Start free.
- Practice and Progress are not top-level nav items. The `/practice` index is replaced by the cert Practice tab.
- **Mobile nav, signed in:** a bottom bar with Home, Study, Search and Account, hidden during sessions.
- **Sessions run in focus mode:** Exit, a progress bar and a counter only.
- **Home (Today):** shows one "Next step" chosen by plain rules (section 5), plus three secondary actions. There is no stat-tile grid.
- **Search:** a grouped ⌘K overlay (Topics, Notes, Questions, Certs), scoped to the current cert by default. Answers are never shown in results. It starts with Postgres full-text search, not semantic or vector search.
- **Themes:** both ship. Light is screens A to E and full dark is screens F and G, switched by the existing `next-themes` ThemeToggle. The dark hero bands appear in both themes.
- **Vendor logos:** come from `public/vendors/*.svg` and always sit on white tiles.
- **No unbuilt features:** nothing is advertised without a working UI behind it.

## 2. Design tokens

**Fonts:** Geist and Geist Mono, both already bundled. Mono is for codes, counts, timers and percentages.

| Token | Light | Dark | Use |
|---|---|---|---|
| background | #F6F7FB | #070B17 | page ground |
| card | #FFFFFF | #0E1426 | panels |
| foreground | #0F172A | #E8EBF5 | text |
| muted-foreground | #5B6478 | #9AA3BF | secondary text |
| border | #E4E7EF | rgba(255,255,255,.08) | hairlines |
| primary / brand | #4F46E5 | #4F46E5 (fills), #818CF8 (text) | signal |
| signal-soft | #EEF0FF | rgba(99,102,241,.2) | selected states |
| midnight | #0B1020 | #070B17 | hero bands (dot grid) |
| strong | #14B8A6 (text #0F766E) | #2DD4BF | 75% and above |
| weak | #F59E0B (text #B45309) | #FBBF24 | under 60% |
| incorrect | #EF4444 | #F87171 | wrong answer |
| mock | #0284C7 | #38BDF8 | mock exams |

**Radii and spacing:**
- Cards use a 16px radius, inputs and buttons 10px, pills 999px.
- Spacing is on a 4px base.

**Dot grid:** `background-image: radial-gradient(rgba(255,255,255,.09) 1px, transparent 1px); background-size: 22px 22px;`

## 3. Motion rules

- **Data reveals:** rings and bars fill on load. Reveals take up to 1.8s and UI transitions 150 to 250ms.
- **Loops:** only in the marketing hero, and slow.
- **Pulsing:** at most one pulsing element per screen.
- **During a question:** nothing moves except the timer and the feedback state.
- **Reduced motion:** everything turns off under `prefers-reduced-motion`, and the final state still renders.
- **tsparticles:** the local work adds it. Keep it to the marketing hero, if anywhere. It should never load on cert, practice or dashboard routes.

## 4. Data the UX depends on (direction only, design later)

The UX needs per-question history. Weak areas, mistakes, readiness and "what changed" cannot be computed from the current ExamAttempt aggregate. This is the same work as the attempt lifecycle the handoff calls for, so design them together:

- **Content hierarchy:** Certification → Exam Version → Domain → Topic (one level) → Question. Domain weights total 100 per exam version.
- **Questions:** stable option IDs, single-choice and multiple-select, and the workflow `draft → in_review → published → retired`.
- **Server-side attempt lifecycle:** one attempt record holds the mode (quick, domain, weak, mistakes, mock), the server-chosen question set, the server start time and the per-question answers.
- **Server checks:** practice-mode checks are only allowed for questions in the caller's active attempt.

Proposed derived values, to be revisited at design time:
- **Topic mastery:** accuracy on the last 10 attempts in that topic.
- **Domain score:** topic mastery weighted by question count.
- **Readiness:** the sum of each domain score times its exam weight, blended 70/30 with the latest mock score.
- **Labels:** under 60 is Not ready, 60 to 79 is Getting close, 80 and above is Ready.

## 5. Next-step rules (first match wins)

1. A session is in progress: Resume.
2. No attempts yet: Quick 10 baseline.
3. 10 or more unreviewed mistakes: Review mistakes.
4. A domain is under 60% with 15 or more attempts: Drill that domain.
5. 150 or more answered and no mock in 7 days: Mock exam.
6. Otherwise: Quick 10 mixed.

Each card states its reason.

## 6. Proposed implementation order (by user impact, then risk)

Each item is one task, with its own Claude Code prompt and its own review, and no commit without approval.

| # | Task | User impact | Risk | Needs data model work |
|---|---|---|---|---|
| 0 | Read-only reconciliation of local uncommitted work against this spec | none | none | no |
| 1 | Remove unbuilt claims and dead links, show all practice sets | high (trust) | low | no |
| 2 | Theme tokens (light and dark), logo mark, one shared header, hero bands | high | low to medium | no |
| 3 | Focus-mode session header and mobile tab bar | medium | low | no |
| 4 | Quick 10 sampler on the existing PracticeSet questions, using server grading | high | medium | no |
| 5 | User test with about 20 people | decides 6 to 9 | none | no |
| 6 | Content model and attempt lifecycle design (section 4) | enables 7 to 9 | high | yes |
| 7 | Cert workspace Overview (readiness, domains, next step) | high | medium | yes |
| 8 | Home (Today), results "what changed", Mistakes tab | high | medium | yes |
| 9 | Search: ⌘K overlay and /search on Postgres full-text | medium to high | medium | partly (topics) |

## 7. Screen reference (canvas artboards)

- **Light theme:**
  - A: Homepage
  - B: Search overlay "IAM"
  - C: Cert workspace
  - D: Home/Today
  - E: Mobile practice flow
- **Dark theme:**
  - F: Homepage, full dark with motion
  - G: Cert workspace, full dark with motion
  