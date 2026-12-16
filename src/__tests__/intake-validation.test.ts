/**
 * @jest-environment node
 */
import { IntakeSchema } from '../lib/intake-schema';

// ── Test 1 — valid LLM output passes ─────────────────────────────────────────

test('valid intake payload passes schema validation', () => {
  const validPayload = {
    id: 'intake-abc123',
    companyName: 'Acme Corp',
    email: 'user@acme.com',
    workloads: [
      {
        modelId: 'gpt-4o',
        provider: 'openai',
        requestsPerMonth: 10_000,
        avgInputTokens: 800,
        avgOutputTokens: 300,
        taskType: 'chat',
        qualityRequirement: 'good_enough',
        repeatedPrefixPercent: 40,
        batchablePercent: 20,
      },
    ],
  };

  const result = IntakeSchema.safeParse(validPayload);
  expect(result.success).toBe(true);
});

// ── Test 2 — missing required fields fail ─────────────────────────────────────

test('intake payload missing required fields fails with descriptive errors', () => {
  // Missing companyName, email, and workloads entirely
  const invalidPayload = {
    id: 'intake-xyz',
  };

  const result = IntakeSchema.safeParse(invalidPayload);
  expect(result.success).toBe(false);

  if (!result.success) {
    const fields = result.error.issues.map((i) => i.path[0]);
    expect(fields).toContain('companyName');
    expect(fields).toContain('email');
    expect(fields).toContain('workloads');
  }
});

// ── Test 3 — invalid email fails ─────────────────────────────────────────────

test('intake payload with invalid email fails validation', () => {
  const payload = {
    id: 'intake-bad-email',
    companyName: 'Test Co',
    email: 'not-an-email',
    workloads: [
      {
        modelId: 'gpt-4o-mini',
        provider: 'openai',
        requestsPerMonth: 5_000,
        avgInputTokens: 500,
        avgOutputTokens: 150,
        taskType: 'classification',
        qualityRequirement: 'cheapest',
        repeatedPrefixPercent: 0,
        batchablePercent: 50,
      },
    ],
  };

  const result = IntakeSchema.safeParse(payload);
  expect(result.success).toBe(false);

  if (!result.success) {
    const emailIssue = result.error.issues.find((i) => i.path[0] === 'email');
    expect(emailIssue).toBeDefined();
  }
});
