import { z } from 'zod';

export const WorkloadLineSchema = z.object({
  provider: z.enum(['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq']),
  modelId: z.string().min(1),
  requestsPerMonth: z.number().positive(),
  avgInputTokens: z.number().positive(),
  avgOutputTokens: z.number().positive(),
  taskType: z.enum(['chat', 'classification', 'extraction', 'summarisation', 'code_generation', 'rag', 'qa', 'agentic']),
  qualityRequirement: z.enum(['frontier', 'good_enough', 'cheapest']),
  repeatedPrefixPercent: z.number().min(0).max(100),
  batchablePercent: z.number().min(0).max(100),
  isInferred: z.boolean().optional(),  // true if LLM inferred this value
});

export const IntakeOutputSchema = z.object({
  workloads: z.array(WorkloadLineSchema).min(1).max(20),
  inferenceNotes: z.string().optional(),
});

export type WorkloadLineInput = z.infer<typeof WorkloadLineSchema>;
export type IntakeOutput = z.infer<typeof IntakeOutputSchema>;
