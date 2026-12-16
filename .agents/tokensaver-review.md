# TokenSaver Review

## Evidence Summary

### File Presence

| Required file | Present |
|---|---|
| `src/lib/cost-engine.ts` | ✅ |
| `src/app/api/intake/route.ts` | ✅ |
| `src/app/report/[id]/page.tsx` | ✅ |
| `src/app/api/leads/route.ts` | ✅ |
| `src/app/api/og/[id]/route.tsx` | ✅ |
| `src/__tests__/cost-engine.test.ts` | ✅ |
| `src/__tests__/intake-validation.test.ts` | ✅ |
| `src/__tests__/pricing-data.test.ts` | ✅ |
| `supabase/schema.sql` | ✅ |
| `.github/workflows/ci.yml` | ✅ |

**Total test count:** 5 (cost-engine) + 4 (intake-validation) + 5 (pricing-data) = **14 tests** — meets the 8+ requirement.

**Markdown files (14 required, 14 present):**  
ARCHITECTURE.md, BUILD_LOG.md, CUSTOMER_CONVERSATIONS.md, DEPLOYMENT.md, GTM.md, LANDING_COPY.md, METRICS.md, MODEL_TIERS.md, PRICING_SOURCES.md, PROMPTS.md, README.md, RETRO.md, TESTS.md, UNIT_ECONOMICS.md — all substantive.

### Secrets check

No hardcoded secrets found. All credentials are read from `process.env.*`. `.env.example` lists placeholders only.

### Rate limiting

- `/api/intake`: in-memory 10 req/hr/IP — present, correctly returns 429.
- `/api/leads`: in-memory 5 req/hr/IP — present, correctly returns 429.

### TypeScript

No obvious type errors. `params` are typed as `Promise<{ id: string }>` (Next.js 15 convention) and awaited correctly. Import paths use `@/src/...` alias consistently.

---

## Blockers

### HIGH — Routing savings computed against unreduced cost, causing negative `optimisedMonthlyCost`

**File:** `src/lib/cost-engine.ts`, lines ~175–193 (Lever 4 — ROUTING block).

**Trigger path:** Any workload where the recommended model supports caching and/or batch (`supportsBatch: true`, `batchDiscount > 0`, `supportsPromptCaching: true`) and the caller sets `batchablePercent` or `repeatedPrefixPercent` to meaningful values, while a cheaper `small`-tier model exists for the same task type.

**Root cause:** `routingSavings` is calculated as:
```
costOnRecommended - routedCost
  where costOnRecommended = naiveMonthlyCost(recommendedModel, ...)   // full un-cached, un-batched
        routedCost        = 0.6 * costOnSmall + 0.4 * costOnRecommended
```
This saving is then subtracted from `costAfterBatch`, which is already reduced by caching and batch discounts. When caching + batch together reduce `costAfterBatch` significantly, `routingSavings` can exceed `costAfterBatch`, making `costAfterRouting` negative. `committedCapacitySavings` then becomes negative (20% of a negative number), which partially undoes the overcount but `optimisedMonthlyCost` still ends up negative.

**Example:** claude-3-5-sonnet with `batchablePercent: 100` (50% batch discount), `repeatedPrefixPercent: 60` (10% cache-read price), `qualityRequirement: 'good_enough'` → `costAfterBatch` ≈ 35% of `costOnRecommended`. `routingSavings` ≈ 60% of `costOnRecommended` (60/40 split to open-mistral-7b). `costAfterRouting` ≈ −25% of original cost. `savings.total` will exceed `currentMonthlyCost`, violating the no-double-counting invariant tested in test 5.

Test 5's workload 2 (claude-3-5-sonnet, good_enough, 60% caching, 100% batch) is exactly this case. The test passes today only if the routing savings happen to not exceed `costAfterBatch` for the specific numbers chosen — but the structural guard is missing.

**Fix:** Cap `routingSavings` to `costAfterBatch` before subtracting, so `costAfterRouting` can never go below zero:
```ts
// after computing routingSavings:
routingSavings = Math.min(routingSavings, costAfterBatch);
const costAfterRouting = costAfterBatch - routingSavings;
```
Alternatively, compute routing savings as a fraction of `costAfterBatch` rather than re-deriving from the full naive cost on the recommended model.

---

## Passing criteria

- All required files exist: ✅
- 14 markdown files with substantial content: ✅
- Secrets not hardcoded: ✅
- Rate limiting on intake and leads: ✅
- 14 unit tests covering meaningful logic: ✅
- TypeScript: no obvious compile errors ✅
- Cost engine — double-counting: ❌ (routing lever overdraws `costAfterBatch`)
