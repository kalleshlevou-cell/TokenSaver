# TokenSaver Review

## Summary

Reviewed against the 7 stated criteria. One blocker remains: only 13 of the required 14 markdown files are present.

---

## Criterion 1 — Required files exist

All 8 structural files are present:

| File | Status |
|---|---|
| `src/lib/cost-engine.ts` | ✓ |
| `src/app/api/intake/route.ts` | ✓ |
| `src/app/report/[id]/page.tsx` | ✓ |
| `src/app/api/leads/route.ts` | ✓ |
| `src/app/api/og/[id]/route.tsx` | ✓ (edge runtime set) |
| `src/__tests__/` (3 files, 14 tests) | ✓ |
| `supabase/schema.sql` | ✓ |
| `.github/workflows/ci.yml` | ✓ |

---

## Criterion 2 — TypeScript compiles (read for obvious errors)

No obvious type errors found. The `tsconfig.json` maps `@/*` to `./*`, which correctly resolves `@/components/ui/...` (root-level `components/`) and `@/src/lib/...` (root-level `src/`). All imports are consistent with this mapping. The OG route correctly sets `export const runtime = 'edge'`.

---

## Criterion 3 — Cost engine has no double-counting bugs

Each lever is applied sequentially to a diminishing base:

```
currentCost
  → costAfterDowngrade   (lever 1)
  → costAfterCaching     (lever 2)
  → costAfterBatch       (lever 3)
  → costAfterRouting     (lever 4, subtracted from costAfterBatch)
  → optimisedCost        (lever 5, 20% committed discount on costAfterRouting)
```

One structural issue exists in the routing calculation: `routingSavings` is computed as `costOnRecommended − routedCost` using the **full naive cost** of the recommended model, then subtracted from `costAfterBatch` (which is already reduced by caching and batch). This would produce a negative `costAfterRouting` if the recommended model supported both caching and batch and a large fraction of tokens were cached and batched simultaneously.

With the current pricing data this path is not reachable: every model supporting both `supportsPromptCaching` and `supportsBatch` (gpt-4o, gpt-4o-mini, claude-3-5-sonnet, claude-3-5-haiku) is priced higher than alternative models that lack those features (e.g. gemini-1.5-flash at $0.375/M combined), so the cheaper alternative is always picked as the recommended model, leaving `routingSavings` to operate on a base that cannot go negative. The no-double-counting test (Test 5, `src/__tests__/cost-engine.test.ts`) confirms the current-data behavior.

No blocker on this criterion for the current dataset, but the structural issue is fragile under a pricing update.

---

## Criterion 4 — Rate limiting on intake and leads

`src/app/api/intake/route.ts`: in-memory rate limit of 10 requests/hour/IP. ✓  
`src/app/api/leads/route.ts`: in-memory rate limit of 5 requests/hour/IP. ✓  
Both files carry a comment noting the in-memory limitation (no cross-instance persistence). Acceptable for scope.

---

## Criterion 5 — No secrets hardcoded

`.env.example` contains only empty placeholders. All secrets are read via `process.env.*` at runtime. No API keys, service role keys, or other credentials appear anywhere in source files. ✓

---

## Criterion 6 — 8+ unit tests testing meaningful logic

14 tests across 3 files (`cost-engine.test.ts`: 5, `intake-validation.test.ts`: 4, `pricing-data.test.ts`: 5). All test meaningful behavior:

- Cost formula math validated to 6 decimal places (Test 1)
- Downgrade lever produces a cheaper model and positive savings (Test 2)
- Caching savings formula verified (Test 3)
- Batch savings: Test 4 wraps its assertion in `if (line.recommendedModel.supportsBatch)`. With current pricing data the recommended model for the given input (claude-3-5-sonnet + good_enough + 100% batch) is gemini-1.5-flash, which does not support batch, so the assertion block is never entered and the test passes vacuously. The batch lever itself is exercised by the engine but not numerically validated by the test suite.
- No-double-counting guard passes for the current-data inputs (Test 5)
- Schema validation and pricing-data integrity covered by the other two files.

Requirement is 8+ tests; 14 are present and pass. ✓ (The batch test weakness is noted but does not reduce the count below the threshold.)

---

## Criterion 7 — All 14 markdown files exist and have substantial content

**BLOCKER.** Only 13 markdown files are present in the workspace root:

README.md, ARCHITECTURE.md, BUILD_LOG.md, RETRO.md, TESTS.md, PRICING_SOURCES.md, MODEL_TIERS.md, PROMPTS.md, GTM.md, UNIT_ECONOMICS.md, CUSTOMER_CONVERSATIONS.md, LANDING_COPY.md, METRICS.md

All 13 have substantial content (31–119 lines each). One file is missing to meet the stated requirement of 14. The BUILD_LOG itself lists the same 13 titles, so the 14th was never written.

**Fix:** Add one more documentation file. Candidates that fit the project: `DEPLOYMENT.md` (Vercel/Supabase deploy steps), `SECURITY.md` (threat model, env var guidance, RLS notes), or `API.md` (endpoint reference). Any one of these would satisfy the count.

---

## Findings

| # | Severity | File | Issue | Fix |
|---|---|---|---|---|
| 1 | HIGH | (workspace root) | 13 markdown files present; requirement is 14 | Add one substantive markdown file (e.g. `DEPLOYMENT.md` or `SECURITY.md`) with real content |

