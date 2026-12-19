# ExamOps — UI v3 Redesign Spec

Three targeted changes. High visual impact, minimal functional risk. Commit separately.

## What does NOT change
- Practice exam UI (image 4) — already good, leave it
- Routing, auth, DB, API layer — untouched
- Tailwind v4 CSS config approach — preserved
- shadcn/ui primitives — kept as-is
- Light/dark theme toggle — preserved

---

## Change 1 — Homepage hero: particle field + stat pills + vendor logos on cards

### A. Particle background (hero section only)

Install `tsparticles` (the exact library escbash uses):
```bash
npm install @tsparticles/react @tsparticles/slim
```

Create `src/components/particle-background.tsx` — client component:
- Renders a canvas behind the hero section only (not full page)
- Config: small white dots (~0.8px radius), low opacity (0.15–0.25), slow random drift, no lines/connections
- Reduced motion: `prefers-reduced-motion` → render nothing (accessibility)
- z-index: -1, position absolute, covers hero section div

Wrap the existing hero `<section>` in a `relative overflow-hidden` div and mount `<ParticleBackground />` inside it absolutely.

### B. Stat pills — make them visible

Current "3 certs · 390 questions · 6 practice sets" is a single muted text line. Replace with three distinct pill badges:

```
┌─────────────────┐  ┌──────────────────────┐  ┌──────────────────┐
│  3  Certs       │  │  390  Questions       │  │  6  Practice sets│
└─────────────────┘  └──────────────────────┘  └──────────────────┘
```

Each pill: `bg-white/5 border border-white/10 rounded-full px-4 py-1.5` with the number in `font-semibold text-white` and the label in `text-muted-foreground text-sm`. Flex row, gap-3, centered below the CTA buttons.

### C. Cert cards — vendor identity

**The gray circle placeholder is the biggest credibility problem.** Fix:

Each `Certification` row has `logoSlug` and `brandColor`. Use both:

Replace the placeholder circle with a colored vendor badge:
```
┌─ card ─────────────────────────────────────┐
│ ┌──────────────────────────────────────┐   │
│ │  [brandColor gradient strip, 4px top]│   │
│ └──────────────────────────────────────┘   │
│                                            │
│  ┌────────────────┐                        │
│  │ vendor badge   │  AWS                   │
│  │ (colored bg)   │  VENDOR LABEL          │
│  └────────────────┘                        │
│                                            │
│  AWS Certified Cloud Practitioner (CLF-C02)│
│                                            │
│  390 questions    6 sets    Free →         │
└────────────────────────────────────────────┘
```

Vendor badge: a `rounded-lg` box, `12×12` (48px), using `brandColor` as background at 20% opacity with `brandColor` as text/icon color at full opacity. Show vendor initial letter in `font-bold text-lg` when no real logo SVG is available (AWS → "A", GCP → "G", Azure → "Az").

When `/public/vendors/{logoSlug}.svg` exists (aws.svg, gcp.svg, azure.svg per the prior visual polish milestone): render `<img src="/vendors/{logoSlug}.svg" />` at 28px inside the colored badge box.

Brand color top border: increase from current 2px to 3px, use `brandColor` directly via inline style. Already works, just needs visual emphasis.

Card hover: existing glow is correct. Add `translateY(-2px)` on hover via `transition-transform duration-200`.

Commit after Change 1: `"UI v3: particle hero, stat pills, vendor identity on cert cards"`

---

## Change 2 — Cert detail page: domain progress bars + vendor hero accent

**Current**: plain numbered circles + bordered rectangles for domains. Flat, no brand identity.

### A. Vendor hero section

Add a branded hero band at the top of `/certs/[slug]`:

```
┌────────────────────────────────────────────┐
│  [subtle radial gradient: brandColor → transparent, left side]
│                                            │
│  ┌────┐                                    │
│  │ A  │  AWS                               │  ← vendor badge (same as card)
│  └────┘  AWS Certified Cloud Practitioner  │
│                                            │
│  CLF-C02  ·  4 domains  ·  390 questions  ·  ~10 hrs  ·  70% passing
│                                            │
│  ┌─────────────────────┐  ┌────────────┐  │
│  │  Start Practice     │  │  View Notes│  │
│  └─────────────────────┘  └────────────┘  │
└────────────────────────────────────────────┘
```

The radial gradient: `background: radial-gradient(ellipse at 20% 50%, color-mix(in oklch, {brandColor} 12%, transparent), transparent 70%)` — subtle, not loud. Same pattern already used on cert detail page hero tint (Phase C of visual-polish-spec). Increase the opacity slightly from the current barely-visible level to `12%`.

Vendor badge: same component as the card badge — extract to `src/components/vendor-badge.tsx` (size prop: sm/md/lg).

### B. Domain cards — add progress bars

Current domain cards are plain bordered boxes with text. Add:

```
┌──────────────────────────────────────────────┐
│  ① Cloud Technology and Services             │
│     34% of exam · 132 questions · ~198 min   │
│                                              │
│  ████████████████░░░░░░░░░░░░░░░░░░░░  34%  │
│                                              │
│                              → Practice this │
└──────────────────────────────────────────────┘
```

The progress bar: shadcn `<Progress value={domainWeight} />` styled with `brandColor` as the fill via CSS custom property. Bar shows the domain's weight in the exam (34% = 34/100 filled), NOT user completion (no per-question tracking exists yet — don't fake it).

Label the bar clearly: `"Exam weight"` in `text-xs text-muted-foreground` above or beside it so users don't confuse it with their own progress.

"Practice this" link → filters practice exams by domain if that route exists, otherwise links to the first practice set.

The numbered circles: change from current indigo fill to use `brandColor` at full opacity. Extract the color via inline style.

### C. Practice set cards — clearer call to action

Current: each set shows question count + set number. Add:
- Set difficulty indicator: BEGINNER / STANDARD / ADVANCED label (Sets 1-2 → BEGINNER, 3-4 → STANDARD, 5-6 → ADVANCED) — simple static mapping for now
- Estimated time: `examDurationMinutes` already on the cert (90 min) — show it
- Cleaner CTA: "Start exam →" in `brandColor` instead of generic button

Commit after Change 2: `"UI v3: cert detail vendor hero, domain progress bars, branded set cards"`

---

## Change 3 — Global: search bar in nav/catalog + micro-interactions

### A. Search bar on /certs page

Current: filter chips only. Add a text search input above the chips:

```
┌──────────────────────────────────────────────┐
│  🔍  Search certifications...                │
└──────────────────────────────────────────────┘
  All  ·  AWS  ·  Azure  ·  GCP  ·  Kubernetes...
```

Client-side filtering (no API needed) — filter `certifications` array by `name.toLowerCase().includes(query)`. Works fine at 3-20 certs. Add `useState` for search query, derive filtered list, render empty state when nothing matches.

Input: `bg-muted/50 border-border rounded-xl px-4 py-2.5 w-full max-w-lg` with a `Search` lucide icon inside left edge.

### B. Button micro-interactions

For the primary CTA buttons (Start exam, Browse certifications, Get started): add `active:scale-95 transition-transform duration-100`. One line per button, makes clicks feel physical.

### C. Nav search hint (desktop only)

On the nav bar, add a subtle search trigger button (right of theme toggle):
```
┌──────────────────────┐
│  ⌘K  Search...       │  ← muted, pill-shaped, click opens /certs with focus on search
└──────────────────────┘
```

`onClick` → `router.push('/certs?focus=search')` and auto-focus the search input on that page. No modal, no complex command palette — just navigation. Upgrade to real command palette (cmdk) later if users ask for it.

Commit after Change 3: `"UI v3: catalog search, button micro-interactions, nav search hint"`

---

## New dependency
- `@tsparticles/react` + `@tsparticles/slim` (Change 1 only)

Everything else uses existing deps (shadcn Progress, lucide-react, inline styles).

## Files changing

**New:**
- `src/components/particle-background.tsx`
- `src/components/vendor-badge.tsx`

**Modified:**
- `src/app/(marketing)/page.tsx` (particle, stat pills, cert card vendor badge)
- `src/app/(marketing)/certs/page.tsx` (search input)
- `src/app/(marketing)/certs/[slug]/page.tsx` (vendor hero, domain progress bars, set cards)
- `src/components/marketing/nav.tsx` (search hint)

## Verification (Playwright, all must pass)

1. Homepage hero: canvas element visible behind headline, not covering nav or buttons
2. Homepage hero: `prefers-reduced-motion: reduce` → canvas absent from DOM
3. Stat pills: three separate pill elements visible (not one text string)
4. AWS cert card: colored vendor badge visible (not a gray circle)
5. AWS cert card: `translateY(-2px)` on hover (check computed transform)
6. Cert detail hero: branded radial gradient visible on AWS page (check computed background)
7. Domain cards: `<progress>` or shadcn Progress element present per domain
8. Domain progress bar fill: uses AWS orange (#FF9900) on CLF-C02 page
9. Catalog page: search input present, filtering "AWS" shows only AWS certs
10. Search input: empty state message when search matches nothing
11. CTA buttons: `active:scale-95` class present
12. Nav: search hint button present on desktop, click navigates to /certs

Report each pass/fail with screenshot for items 1, 4, 6, 7, 9.