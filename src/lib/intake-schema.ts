// src/lib/intake-schema.ts
// Zod schema for the LLM intake form submission.

import { z } from 'zod';

export const IntakeLineSchema = z.object({
  modelId: z.string().min(1, 'modelId is required'),
  provider: z.enum(['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq']),
  requestsPerMonth: z.number().int().positive('requestsPerMonth must be a positive integer'),
  avgInputTokens: z.number().int().positive('avgInputTokens must be a positive integer'),
  avgOutputTokens: z.number().int().positive('avgOutputTokens must be a positive integer'),
  taskType: z.enum([
    'chat',
    'classification',
    'extraction',
    'summarisation',
    'code_generation',
    'rag',
    'qa',
    'agentic',
  ]),
  qualityRequirement: z.enum(['frontier', 'good_enough', 'cheapest']),
  repeatedPrefixPercent: z.number().min(0).max(100),
  batchablePercent: z.number().min(0).max(100),
});

export const IntakeSchema = z.object({
  id: z.string().min(1, 'id is required'),
  companyName: z.string().min(1, 'companyName is required'),
  email: z.string().email('email must be a valid email address'),
  workloads: z.array(IntakeLineSchema).min(1, 'at least one workload is required'),
});

export type IntakeLine = z.infer<typeof IntakeLineSchema>;
export type Intake = z.infer<typeof IntakeSchema>;
