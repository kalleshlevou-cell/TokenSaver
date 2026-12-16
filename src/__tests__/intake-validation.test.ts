/**
 * @jest-environment node
 */
import { IntakeOutputSchema, WorkloadLineSchema } from '../lib/intake-schema';

const validWorkload = {
  provider: 'openai',
  modelId: 'gpt-4o',
  requestsPerMonth: 10_000,
  avgInputTokens: 800,
  avgOutputTokens: 300,
  taskType: 'chat',
  qualityRequirement: 'good_enough',
  repeatedPrefixPercent: 40,
  batchablePercent: 20,
};

// ── Test 1 — valid LLM output passes ─────────────────────────────────────────

test('valid IntakeOutput payload passes schema validation', () => {
  const result = IntakeOutputSchema.safeParse({
    workloads: [validWorkload],
    inferenceNotes: 'Inferred token counts from description.',
  });
  expect(result.success).toBe(true);
});

// ── Test 2 — empty workloads array fails ──────────────────────────────────────

test('IntakeOutput with empty workloads array fails validation', () => {
  const result = IntakeOutputSchema.safeParse({ workloads: [] });
  expect(result.success).toBe(false);
});

// ── Test 3 — invalid provider fails ──────────────────────────────────────────

test('WorkloadLine with invalid provider fails validation', () => {
  const result = WorkloadLineSchema.safeParse({ ...validWorkload, provider: 'unknown_provider' });
  expect(result.success).toBe(false);
});

// ── Test 4 — isInferred field is optional ────────────────────────────────────

test('WorkloadLine accepts isInferred flag', () => {
  const result = WorkloadLineSchema.safeParse({ ...validWorkload, isInferred: true });
  expect(result.success).toBe(true);
  if (result.success) {
    expect(result.data.isInferred).toBe(true);
  }
});
