# Immediate prompt/validation improvements for question generation

Add BOTH of these before generating Domain 1's batch. Small, cheap, meaningful quality lift.

## 1. Update `scripts/generate-questions/prompts.ts` — quality criteria

Add this block to the base system prompt (append to the existing rules):

```
QUALITY REQUIREMENTS (every question must satisfy all):
- Tests a published CLF-C02 exam objective (not generic AWS trivia).
- Exactly one option must be the single best answer. The remaining options should be technically incorrect or clearly less appropriate in the given scenario. Avoid questions where multiple answers could reasonably be defended.
- 4 options total. Never use "All of the above" or "None of the above".
- Prefer scenario-based framing (a company/situation) over pure recall — but not every question needs to be a scenario.
- Distractors must be realistic services or concepts that a beginner might reasonably confuse with the correct answer. Never joke options.
- explanation (1-2 sentences): why the correct answer is correct, in blunt plain language.
- detailedExplanation (3-6 sentences): explains WHY the correct answer is correct AND why each notable wrong answer is wrong. Include the AWS concept the learner needs to understand.
- Never reference "Question #N", "Topic 1", or any exam-dump formatting.
- Use current AWS service names — no deprecated names (e.g. use "AWS Systems Manager Parameter Store" not "AWS SSM Parameter Store" as informal).
- Do not repeat scenarios that appear in the "already covered" list passed with the prompt.

BATCH-LEVEL TARGET:
- Aim for roughly even distribution of correct answers across positions A/B/C/D within this batch. Perfect balance is not required — a 14-question batch might land at 3/4/3/4 or 4/3/4/3, which is fine. Just do not cluster correct answers heavily in one position.
```

## 2. Update `scripts/generate-questions/validate.ts` — answer position audit

Add this validation after the existing per-question checks (batch-level check):

```ts
// Batch-level: answer position distribution check
function auditAnswerDistribution(questions: GeneratedQuestion[]): string[] {
  const errors: string[] = [];
  const positions: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };

  for (const q of questions) {
    // For multi-answer, count each correct position
    for (const correctText of q.correctAnswers) {
      const idx = q.options.indexOf(correctText);
      if (idx >= 0 && idx < 4) positions[idx]++;
    }
  }

  const total = Object.values(positions).reduce((a, b) => a + b, 0);
  if (total === 0) return errors;

  const labels = ['A', 'B', 'C', 'D'];
  for (let i = 0; i < 4; i++) {
    const pct = positions[i] / total;
    if (pct > 0.4) {
      errors.push(`Answer position ${labels[i]} is over-represented: ${(pct * 100).toFixed(0)}% (>40% threshold). Regenerate batch.`);
    }
  }

  return errors;
}
```

Call `auditAnswerDistribution(validQuestions)` after per-question validation. If it returns errors, fail the batch and print the distribution so the reviewer can decide whether to regenerate or accept.

Also print the distribution on success (as info, not error) so we can see the pattern:
```
Answer distribution: A×5 (25%), B×5 (25%), C×6 (30%), D×4 (20%) — OK
```

## Verification

Re-run the 2-question smoke test with the updated prompt. Confirm output still passes validation. Then proceed with Domain 1 batch generation.

Nothing else changes — no schema migrations, no new files, no infra additions. Just prompt text + one validation function.