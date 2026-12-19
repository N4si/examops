# ExamOps — Question Generation Pipeline Spec

Node script that generates CLF-C02 practice questions via the Google Gemini API (free tier), domain-by-domain, validated, output as JSON matching the bulk-upload API's schema. Human reviews each domain batch before it's uploaded.

## Scope for this milestone

- Generate **6 full practice sets** for AWS Cloud Practitioner (CLF-C02).
- Each set: **65 questions**, **90-minute timer** (matches real exam).
- Domain distribution per set (matches CLF-C02 exam guide):

| Domain | Per set |
|---|---|
| Cloud Concepts | 16 |
| Security and Compliance | 19 |
| Cloud Technology and Services | 22 |
| Billing, Pricing and Support | 8 |
| **Total per set** | **65** |

- Total across 6 sets: **390 unique questions**. No duplication across sets.
- Set 1 currently has 8 seeded questions — keep them, generate 57 more for Set 1, then 65 each for Sets 2-6 = **377 to generate**.
- Also add to `Certification` schema: `examDurationMinutes Int @default(90)` and `examQuestionCount Int @default(65)`. Migration name: `add_exam_format_meta`. Seed CLF-C02 with 90 and 65.
- Update `PracticeExam` component to read those fields — Set 1-6 all use the same 90-min timer from cert, not hardcoded.

## Pipeline structure

Directory: `scripts/generate-questions/`

Files:
- `scripts/generate-questions/generate.ts` — main script.
- `scripts/generate-questions/prompts.ts` — the domain-specific system prompts.
- `scripts/generate-questions/validate.ts` — Zod schema + validation logic.
- `scripts/generate-questions/output/` — generated JSON files land here (gitignored except for `.gitkeep`).

## CLI

```
tsx scripts/generate-questions/generate.ts \
  --cert aws-cloud-practitioner \
  --set 1 \
  --domain "Cloud Concepts" \
  --count 14
```

- `--cert`: cert slug (required)
- `--set`: practice set number 1-6 (required, integer)
- `--domain`: exact domain name (required)
- `--count`: how many questions to generate (required, integer)
- `--out`: optional override for output filename (default: `output/<cert>-set<N>-<domain-slug>-<timestamp>.json`)

Script exits non-zero on any validation failure.

## Cross-set deduplication

Before generating a batch, the script must:
1. Query the DB for all existing questions in this cert (all sets) via Prisma
2. Extract just the `text` field from each
3. Pass those as an "already covered — do not repeat" list into the generation prompt
4. Post-generation: fail if any generated question's text is >70% similar to an existing one (simple normalized-string Jaccard on word tokens is fine — no embedding needed)

This prevents Set 3 from re-asking a Set 1 question.

## Model & API

- Google Gemini API (free tier), model `gemini-flash-latest`.
- `GOOGLE_API_KEY` from `.env` (add to `.env.example` too).
- Use the `@google/genai` package. `npm i @google/genai`.
- Single API call per invocation (all questions for the given domain in one prompt).
- Set `maxOutputTokens: 16000` to give headroom for 20-question batches with long explanations.
- Use structured output (`responseMimeType: "application/json"` + `responseSchema` matching the questions-array shape) to guarantee valid JSON. Do NOT rely on prose-parsing.

## Prompts (`prompts.ts`)

One base system prompt + one per-domain user prompt.

**Base system prompt** (excerpt — spec-writer should flesh out to ~500 words):
- You are an AWS certification exam-writer producing practice questions for the AWS Certified Cloud Practitioner (CLF-C02).
- Difficulty range: match the real exam (mostly EASY-MEDIUM, ~20% HARD).
- Every question must have 4 options unless it's a "select N" multi-answer style, which should be no more than 15% of the batch.
- Multi-answer: correctAnswers has 2 items, question stem clearly says "(Choose two.)".
- Every option must be plausible on its face — no throwaway distractors.
- `explanation` is 1-2 sentences (a quick, blunt statement of why the answer is correct).
- `detailedExplanation` is 3-6 sentences: covers WHY the right answer is right, WHY each notable wrong answer is wrong, and any concept the learner needs.
- Never reference "Question #N" or "Topic 1" — no dump-site formatting.
- Do NOT copy exam-dump phrasing. Original scenarios only.
- Do NOT reference AWS services that don't exist or are deprecated.

**Per-domain user prompt** — passes:
- The domain name
- A domain-specific concept list (write these into `prompts.ts` from the official CLF-C02 exam guide's task statements — e.g. Security & Compliance covers shared responsibility, IAM, encryption, compliance programs, Well-Architected security pillar, etc.).
- The count requested.
- Difficulty distribution reminder.

## Validation (`validate.ts`)

Zod schema matching what `/api/admin/questions/bulk` accepts:

```ts
z.object({
  certSlug: z.string(),
  domain: z.string(),
  text: z.string().min(20),
  options: z.array(z.string().min(1)).min(2).max(6),
  correctAnswers: z.array(z.string().min(1)).min(1).max(3),
  explanation: z.string().min(20),
  detailedExplanation: z.string().min(60),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
})
```

Additional runtime checks (fail the whole batch if any question fails):
- Every entry in `correctAnswers` must exist in `options` (string match).
- No duplicates in `options`.
- Domain string exactly matches the requested `--domain`.
- No question `text` appears twice in the batch.
- `certSlug` matches `--cert`.

On failure, print each invalid question's index and the specific errors, then exit 1 without writing the output file.

## Output format

Successful run writes an array of question objects to `output/<filename>.json`, exactly in the shape `/api/admin/questions/bulk` expects. This means the reviewer can upload it directly via `/admin/questions/bulk` after review.

Also print a summary to stdout: count, difficulty breakdown, cost estimate (input+output tokens × Gemini Flash pricing — $0 on the free tier, but print the token counts and what it would cost on paid tier for future reference).

## Review workflow (documented in `scripts/generate-questions/README.md`)

For each domain:
1. Run the generate command for that domain.
2. Open the resulting JSON file in VS Code.
3. Read every question. Fix any factual errors or awkward phrasing directly in the JSON (all fields are plain strings).
4. Once satisfied, upload via `/admin/questions/bulk` (paste JSON or use file upload).
5. After upload, go to `/admin/certs/aws-cloud-practitioner/sets/<setId>/assign` and assign the new questions to Practice Exam 1.

Repeat for all 4 domains. After all 57 are uploaded and assigned, verify the set has 65 total questions.

## Files expected

New:
- `scripts/generate-questions/generate.ts`
- `scripts/generate-questions/prompts.ts`
- `scripts/generate-questions/validate.ts`
- `scripts/generate-questions/README.md`
- `scripts/generate-questions/output/.gitkeep`

Modified:
- `package.json` — add `@google/genai`, add a script alias `"generate-questions": "tsx scripts/generate-questions/generate.ts"`.
- `.env.example` — add `GOOGLE_API_KEY=""`.
- `.gitignore` — add `scripts/generate-questions/output/*.json`.

## Verification (do this yourself before reporting back)

1. Without a `GOOGLE_API_KEY`, the script exits with a clear error message. ✅
2. With a valid key, run for one domain with `--count 2` as a smoke test:
   ```
   tsx scripts/generate-questions/generate.ts --cert aws-cloud-practitioner --set 1 --domain "Cloud Concepts" --count 2
   ```
   Confirm: JSON file created, both questions pass validation, printed cost estimate is sensible (should be well under $0.10 for 2 questions).
3. Deliberately corrupt one output value in a saved JSON (e.g. remove a correctAnswers entry so it no longer matches an option) and re-run validation-only logic; confirm the script rejects it with a clear per-question error.
4. Report: sample question text from step 2 (paste 1 full question so the user can eyeball quality before running the full 57).

Do NOT run the full 57-question generation yet — user must eyeball the 2-question smoke test first and greenlight the full run.