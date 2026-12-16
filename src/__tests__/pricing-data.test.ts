/**
 * @jest-environment node
 */
import { getModelsByProvider, getModel, getCheaperAlternatives, MODELS } from '../lib/pricing-data';

// ── Test 1 — getModelsByProvider returns ≥3 OpenAI models with valid prices ───

test('getModelsByProvider("openai") returns at least 3 models with valid prices', () => {
  const models = getModelsByProvider('openai');

  expect(models.length).toBeGreaterThanOrEqual(3);

  for (const m of models) {
    expect(m.provider).toBe('openai');
    expect(m.inputPricePerMillion).toBeGreaterThan(0);
    expect(m.outputPricePerMillion).toBeGreaterThan(0);
    expect(m.contextWindow).toBeGreaterThan(0);
    expect(m.modelId).toBeTruthy();
    expect(m.displayName).toBeTruthy();
  }
});

// ── Test 2 — getModel returns the right model ─────────────────────────────────

test('getModel returns the correct model for a known provider/modelId pair', () => {
  const model = getModel('anthropic', 'claude-3-5-sonnet');
  expect(model).toBeDefined();
  expect(model!.provider).toBe('anthropic');
  expect(model!.modelId).toBe('claude-3-5-sonnet');
  expect(model!.inputPricePerMillion).toBe(3.00);
  expect(model!.outputPricePerMillion).toBe(15.00);
});

// ── Test 3 — getModel returns undefined for unknown model ─────────────────────

test('getModel returns undefined for an unknown model', () => {
  const model = getModel('openai', 'gpt-99-ultra');
  expect(model).toBeUndefined();
});

// ── Test 4 — getCheaperAlternatives returns only cheaper models ───────────────

test('getCheaperAlternatives("cheapest") returns models cheaper than gpt-4o', () => {
  const gpt4o = getModel('openai', 'gpt-4o')!;
  const alts = getCheaperAlternatives(gpt4o, 'cheapest');

  expect(alts.length).toBeGreaterThan(0);

  const gpt4oTotal = gpt4o.inputPricePerMillion + gpt4o.outputPricePerMillion;
  for (const alt of alts) {
    const altTotal = alt.inputPricePerMillion + alt.outputPricePerMillion;
    expect(altTotal).toBeLessThan(gpt4oTotal);
  }
});

// ── Test 5 — all models have required fields ──────────────────────────────────

test('every model in MODELS has all required fields populated', () => {
  for (const m of MODELS) {
    expect(m.provider).toBeTruthy();
    expect(m.modelId).toBeTruthy();
    expect(m.displayName).toBeTruthy();
    expect(['frontier', 'mid', 'small']).toContain(m.qualityTier);
    expect(m.inputPricePerMillion).toBeGreaterThan(0);
    expect(m.outputPricePerMillion).toBeGreaterThan(0);
    expect(m.contextWindow).toBeGreaterThan(0);
    expect(Array.isArray(m.goodForTasks)).toBe(true);
    expect(m.goodForTasks.length).toBeGreaterThan(0);
  }
});
