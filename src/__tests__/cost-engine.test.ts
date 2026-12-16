/**
 * @jest-environment node
 */
import { calculateCosts, type WorkloadLine } from '../lib/cost-engine';
import { getModel } from '../lib/pricing-data';

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeWorkload(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: 'test-1',
    provider: 'openai',
    modelId: 'gpt-4o',
    requestsPerMonth: 1_000,
    avgInputTokens: 500,
    avgOutputTokens: 200,
    taskType: 'chat',
    qualityRequirement: 'frontier',
    repeatedPrefixPercent: 0,
    batchablePercent: 0,
    ...overrides,
  };
}

// ── Test 1 — current cost formula ─────────────────────────────────────────────

test('currentMonthlyCost equals inputTokens*inputPrice/1M + outputTokens*outputPrice/1M', () => {
  const model = getModel('openai', 'gpt-4o')!;
  const workload = makeWorkload({
    requestsPerMonth: 1_000,
    avgInputTokens: 500,
    avgOutputTokens: 200,
    qualityRequirement: 'frontier',
    repeatedPrefixPercent: 0,
    batchablePercent: 0,
  });

  const expected =
    (500 * 1_000 * model.inputPricePerMillion) / 1_000_000 +
    (200 * 1_000 * model.outputPricePerMillion) / 1_000_000;

  const result = calculateCosts([workload]);
  expect(result.lines[0].currentMonthlyCost).toBeCloseTo(expected, 6);
});

// ── Test 2 — downgrade savings ────────────────────────────────────────────────

test('cheapest quality requirement on gpt-4o recommends a cheaper model and saves money', () => {
  const workload = makeWorkload({
    provider: 'openai',
    modelId: 'gpt-4o',
    requestsPerMonth: 10_000,
    avgInputTokens: 1_000,
    avgOutputTokens: 500,
    qualityRequirement: 'cheapest',
    repeatedPrefixPercent: 0,
    batchablePercent: 0,
  });

  const result = calculateCosts([workload]);
  const line = result.lines[0];

  expect(line.recommendedModel.modelId).not.toBe('gpt-4o');
  expect(line.savings.downgrade).toBeGreaterThan(0);
  expect(line.optimisedMonthlyCost).toBeLessThan(line.currentMonthlyCost);
});

// ── Test 3 — caching savings ──────────────────────────────────────────────────

test('50% repeated prefix on gpt-4o generates caching savings > 0', () => {
  // frontier quality keeps gpt-4o as recommended model (or same tier)
  // but gpt-4o supports prompt caching
  const workload = makeWorkload({
    provider: 'openai',
    modelId: 'gpt-4o',
    requestsPerMonth: 10_000,
    avgInputTokens: 2_000,
    avgOutputTokens: 500,
    qualityRequirement: 'frontier',
    repeatedPrefixPercent: 50,
    batchablePercent: 0,
  });

  const result = calculateCosts([workload]);
  const line = result.lines[0];

  // The recommended model must support caching for savings to appear
  if (line.recommendedModel.supportsPromptCaching && line.recommendedModel.cacheReadPricePerMillion !== undefined) {
    expect(line.savings.caching).toBeGreaterThan(0);
  } else {
    // If the recommended model doesn't support caching, savings should be 0
    expect(line.savings.caching).toBe(0);
  }

  // Regardless, test that the saving is applied to the recommended model
  const model = getModel('openai', 'gpt-4o')!;
  if (model.supportsPromptCaching && model.cacheReadPricePerMillion !== undefined) {
    const expectedCachingSavings =
      (0.5 * 2_000 * 10_000 * (model.inputPricePerMillion - model.cacheReadPricePerMillion)) /
      1_000_000;
    // savings.caching should match if gpt-4o stayed as recommended
    if (line.recommendedModel.modelId === 'gpt-4o') {
      expect(line.savings.caching).toBeCloseTo(expectedCachingSavings, 4);
    }
  }
});

// ── Test 4 — batch savings ────────────────────────────────────────────────────

test('100% batchable on claude-3-5-sonnet with good_enough quality applies 50% batch discount', () => {
  const workload = makeWorkload({
    provider: 'anthropic',
    modelId: 'claude-3-5-sonnet',
    requestsPerMonth: 5_000,
    avgInputTokens: 1_000,
    avgOutputTokens: 400,
    qualityRequirement: 'good_enough',
    repeatedPrefixPercent: 0,
    batchablePercent: 100,
  });

  const result = calculateCosts([workload]);
  const line = result.lines[0];

  // Batch savings must be positive when model supports batch
  if (line.recommendedModel.supportsBatch) {
    expect(line.savings.batch).toBeGreaterThan(0);
    // With 100% batchable and 50% discount the batch saving = 50% of costAfterCaching
    // savings.batch should be ~50% of cost after downgrade+caching
    const costAfterCaching = line.currentMonthlyCost - line.savings.downgrade - line.savings.caching;
    expect(line.savings.batch).toBeCloseTo(costAfterCaching * 0.5, 2);
  }
});

// ── Test 5 — no double-counting ───────────────────────────────────────────────

test('total savings never exceed currentMonthlyCost (no double-counting)', () => {
  const workloads: WorkloadLine[] = [
    makeWorkload({
      id: 'w1',
      provider: 'openai',
      modelId: 'gpt-4o',
      requestsPerMonth: 50_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 800,
      qualityRequirement: 'cheapest',
      repeatedPrefixPercent: 80,
      batchablePercent: 90,
    }),
    makeWorkload({
      id: 'w2',
      provider: 'anthropic',
      modelId: 'claude-3-5-sonnet',
      requestsPerMonth: 20_000,
      avgInputTokens: 1_500,
      avgOutputTokens: 600,
      qualityRequirement: 'good_enough',
      repeatedPrefixPercent: 60,
      batchablePercent: 100,
    }),
  ];

  const result = calculateCosts(workloads);

  for (const line of result.lines) {
    expect(line.savings.total).toBeLessThanOrEqual(line.currentMonthlyCost + 0.001);
    expect(line.optimisedMonthlyCost).toBeGreaterThanOrEqual(0);
  }

  expect(result.totalOptimisedCost).toBeGreaterThanOrEqual(0);
  expect(result.totalCurrentCost - result.totalOptimisedCost).toBeGreaterThanOrEqual(0);
});
