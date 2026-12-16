# Tests

All tests live in `src/__tests__/`. The project uses Jest with `ts-jest` for TypeScript compilation.

## Test Files

### `cost-engine.test.ts`

Five tests covering the `calculateCosts()` function in `src/lib/cost-engine.ts`.

| # | Test name | What it covers |
|---|---|---|
| 1 | `currentMonthlyCost equals inputTokens*inputPrice/1M + outputTokens*outputPrice/1M` | Verifies the base cost formula: `(avgInputTokens × requestsPerMonth × inputPricePerMillion) / 1_000_000 + (avgOutputTokens × requestsPerMonth × outputPricePerMillion) / 1_000_000`. Uses GPT-4o at known prices and checks to 6 decimal places. |
| 2 | `cheapest quality requirement on gpt-4o recommends a cheaper model and saves money` | Confirms that when `qualityRequirement` is `cheapest`, the engine recommends a model other than GPT-4o and the `savings.downgrade` value is positive. Also asserts `optimisedMonthlyCost < currentMonthlyCost`. |
| 3 | `50% repeated prefix on gpt-4o generates caching savings > 0` | Sets `repeatedPrefixPercent: 50` on a GPT-4o workload (which supports prompt caching). Verifies `savings.caching > 0` and that the caching saving matches the expected formula: `(0.5 × avgInputTokens × requestsPerMonth × (inputPrice − cacheReadPrice)) / 1_000_000`. |
| 4 | `100% batchable on claude-3-5-sonnet with good_enough quality applies 50% batch discount` | Sets `batchablePercent: 100` on a Claude 3.5 Sonnet workload. Verifies `savings.batch > 0` and that the batch saving equals ~50% of the cost after downgrade and caching savings are already applied. |
| 5 | `total savings never exceed currentMonthlyCost (no double-counting)` | Runs two workloads simultaneously (GPT-4o with max overlapping optimisations, Claude 3.5 Sonnet with 100% batch). Asserts that `savings.total ≤ currentMonthlyCost` for every line and that `optimisedMonthlyCost ≥ 0` — no negative cost from over-counting. |

---

### `intake-validation.test.ts`

Four tests covering the Zod schemas in `src/lib/intake-schema.ts`.

| # | Test name | What it covers |
|---|---|---|
| 1 | `valid IntakeOutput payload passes schema validation` | Passes a fully-populated, valid workload through `IntakeOutputSchema.safeParse()` and asserts `result.success === true`. |
| 2 | `IntakeOutput with empty workloads array fails validation` | Passes `{ workloads: [] }` and asserts `result.success === false`. The schema requires `z.array(WorkloadLineSchema).min(1)`. |
| 3 | `WorkloadLine with invalid provider fails validation` | Sets `provider: 'unknown_provider'` on an otherwise valid workload. Asserts `result.success === false` because `provider` is a `z.enum`. |
| 4 | `WorkloadLine accepts isInferred flag` | Passes a workload with `isInferred: true` and asserts the parsed output includes `isInferred: true`. Covers the optional `isInferred` field. |

---

### `pricing-data.test.ts`

Five tests covering the helper functions and data integrity in `src/lib/pricing-data.ts`.

| # | Test name | What it covers |
|---|---|---|
| 1 | `getModelsByProvider("openai") returns at least 3 models with valid prices` | Calls `getModelsByProvider('openai')` and asserts length ≥ 3, every model has `provider === 'openai'`, and all price/context fields are positive truthy values. |
| 2 | `getModel returns the correct model for a known provider/modelId pair` | Fetches `anthropic / claude-3-5-sonnet` and asserts exact price values ($3.00 input, $15.00 output). Catches accidental price updates. |
| 3 | `getModel returns undefined for an unknown model` | Calls `getModel('openai', 'gpt-99-ultra')` and asserts `undefined`. |
| 4 | `getCheaperAlternatives("cheapest") returns models cheaper than gpt-4o` | Calls `getCheaperAlternatives(gpt4o, 'cheapest')` and asserts every returned model has a lower combined input+output price than GPT-4o. |
| 5 | `every model in MODELS has all required fields populated` | Iterates the full `MODELS` array and asserts that every model has: truthy `provider`, `modelId`, `displayName`; a valid `qualityTier` enum value; positive `inputPricePerMillion`, `outputPricePerMillion`, `contextWindow`; and a non-empty `goodForTasks` array. |

---

## Running Tests

```bash
# Run all tests once
npm test

# Run with coverage report
npm test -- --coverage
```

Coverage output goes to `coverage/` (gitignored). The CI pipeline runs `npm test` without coverage on every push to `main`.
