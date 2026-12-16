// src/lib/pricing-data.ts
// All prices are per 1,000,000 tokens in USD
// Sources documented in PRICING_SOURCES.md

export type Provider = 'openai' | 'anthropic' | 'google' | 'mistral' | 'deepseek' | 'groq';
export type QualityTier = 'frontier' | 'mid' | 'small';
export type TaskType =
  | 'chat'
  | 'classification'
  | 'extraction'
  | 'summarisation'
  | 'code_generation'
  | 'rag'
  | 'qa'
  | 'agentic';

export interface ModelPricing {
  provider: Provider;
  modelId: string;
  displayName: string;
  qualityTier: QualityTier;
  inputPricePerMillion: number;   // USD per 1M input tokens
  outputPricePerMillion: number;  // USD per 1M output tokens
  cacheReadPricePerMillion?: number;  // USD per 1M cache read tokens (if supported)
  cacheWritePricePerMillion?: number; // USD per 1M cache write tokens (if supported)
  supportsBatch: boolean;
  batchDiscount: number;  // e.g. 0.5 = 50% off
  supportsPromptCaching: boolean;
  contextWindow: number;  // tokens
  goodForTasks: TaskType[];
}

export const MODELS: ModelPricing[] = [
  // ── OpenAI ──────────────────────────────────────────────────────────────────
  {
    provider: 'openai',
    modelId: 'gpt-4o',
    displayName: 'GPT-4o',
    qualityTier: 'frontier',
    inputPricePerMillion: 5.00,
    outputPricePerMillion: 15.00,
    cacheReadPricePerMillion: 1.25,
    supportsBatch: true,
    batchDiscount: 0.5,
    supportsPromptCaching: true,
    contextWindow: 128_000,
    goodForTasks: ['chat', 'code_generation', 'extraction', 'agentic', 'summarisation', 'rag', 'qa'],
  },
  {
    provider: 'openai',
    modelId: 'gpt-4o-mini',
    displayName: 'GPT-4o mini',
    qualityTier: 'mid',
    inputPricePerMillion: 0.15,
    outputPricePerMillion: 0.60,
    cacheReadPricePerMillion: 0.075,
    supportsBatch: true,
    batchDiscount: 0.5,
    supportsPromptCaching: true,
    contextWindow: 128_000,
    goodForTasks: ['chat', 'classification', 'extraction', 'summarisation', 'rag', 'qa'],
  },
  {
    provider: 'openai',
    modelId: 'o1-mini',
    displayName: 'o1-mini',
    qualityTier: 'mid',
    inputPricePerMillion: 3.00,
    outputPricePerMillion: 12.00,
    supportsBatch: false,
    batchDiscount: 0,
    supportsPromptCaching: false,
    contextWindow: 128_000,
    goodForTasks: ['code_generation', 'agentic'],
  },
  {
    provider: 'openai',
    modelId: 'gpt-3.5-turbo',
    displayName: 'GPT-3.5 Turbo',
    qualityTier: 'small',
    inputPricePerMillion: 0.50,
    outputPricePerMillion: 1.50,
    supportsBatch: false,
    batchDiscount: 0,
    supportsPromptCaching: false,
    contextWindow: 16_385,
    goodForTasks: ['chat', 'classification', 'summarisation', 'qa'],
  },

  // ── Anthropic ────────────────────────────────────────────────────────────────
  {
    provider: 'anthropic',
    modelId: 'claude-3-5-sonnet',
    displayName: 'Claude 3.5 Sonnet',
    qualityTier: 'frontier',
    inputPricePerMillion: 3.00,
    outputPricePerMillion: 15.00,
    cacheReadPricePerMillion: 0.30,  // 10% of input price
    cacheWritePricePerMillion: 3.75, // 1.25x input price
    supportsBatch: true,
    batchDiscount: 0.5,
    supportsPromptCaching: true,
    contextWindow: 200_000,
    goodForTasks: ['chat', 'code_generation', 'extraction', 'agentic', 'summarisation', 'rag', 'qa'],
  },
  {
    provider: 'anthropic',
    modelId: 'claude-3-5-haiku',
    displayName: 'Claude 3.5 Haiku',
    qualityTier: 'mid',
    inputPricePerMillion: 0.80,
    outputPricePerMillion: 4.00,
    cacheReadPricePerMillion: 0.08,  // 10% of input price
    cacheWritePricePerMillion: 1.00,
    supportsBatch: true,
    batchDiscount: 0.5,
    supportsPromptCaching: true,
    contextWindow: 200_000,
    goodForTasks: ['chat', 'classification', 'extraction', 'summarisation', 'rag', 'qa'],
  },
  {
    provider: 'anthropic',
    modelId: 'claude-3-haiku',
    displayName: 'Claude 3 Haiku',
    qualityTier: 'small',
    inputPricePerMillion: 0.25,
    outputPricePerMillion: 1.25,
    cacheReadPricePerMillion: 0.025, // 10% of input price
    cacheWritePricePerMillion: 0.30,
    supportsBatch: false,
    batchDiscount: 0,
    supportsPromptCaching: true,
    contextWindow: 200_000,
    goodForTasks: ['chat', 'classification', 'summarisation', 'qa'],
  },

  // ── Google ───────────────────────────────────────────────────────────────────
  {
    provider: 'google',
    modelId: 'gemini-1.5-pro',
    displayName: 'Gemini 1.5 Pro',
    qualityTier: 'frontier',
    inputPricePerMillion: 1.25,   // <=128k context tier
    outputPricePerMillion: 5.00,
    supportsBatch: false,
    batchDiscount: 0,
    supportsPromptCaching: false,
    contextWindow: 2_000_000,
    goodForTasks: ['chat', 'code_generation', 'extraction', 'agentic', 'summarisation', 'rag', 'qa'],
  },
  {
    provider: 'google',
    modelId: 'gemini-1.5-flash',
    displayName: 'Gemini 1.5 Flash',
    qualityTier: 'mid',
    inputPricePerMillion: 0.075,
    outputPricePerMillion: 0.30,
    supportsBatch: false,
    batchDiscount: 0,
    supportsPromptCaching: false,
    contextWindow: 1_000_000,
    goodForTasks: ['chat', 'classification', 'extraction', 'summarisation', 'rag', 'qa'],
  },
  {
    provider: 'google',
    modelId: 'gemini-1.0-pro',
    displayName: 'Gemini 1.0 Pro',
    qualityTier: 'small',
    inputPricePerMillion: 0.50,
    outputPricePerMillion: 1.50,
    supportsBatch: false,
    batchDiscount: 0,
    supportsPromptCaching: false,
    contextWindow: 32_760,
    goodForTasks: ['chat', 'classification', 'summarisation', 'qa'],
  },

  // ── Mistral ──────────────────────────────────────────────────────────────────
  {
    provider: 'mistral',
    modelId: 'mistral-large',
    displayName: 'Mistral Large',
    qualityTier: 'frontier',
    inputPricePerMillion: 2.00,
    outputPricePerMillion: 6.00,
    supportsBatch: false,
    batchDiscount: 0,
    supportsPromptCaching: false,
    contextWindow: 128_000,
    goodForTasks: ['chat', 'code_generation', 'extraction', 'agentic', 'summarisation', 'rag', 'qa'],
  },
  {
    provider: 'mistral',
    modelId: 'mistral-small',
    displayName: 'Mistral Small',
    qualityTier: 'mid',
    inputPricePerMillion: 0.20,
    outputPricePerMillion: 0.60,
    supportsBatch: false,
    batchDiscount: 0,
    supportsPromptCaching: false,
    contextWindow: 32_000,
    goodForTasks: ['chat', 'classification', 'extraction', 'summarisation', 'rag', 'qa'],
  },
  {
    provider: 'mistral',
    modelId: 'open-mistral-7b',
    displayName: 'Mistral 7B',
    qualityTier: 'small',
    inputPricePerMillion: 0.025,
    outputPricePerMillion: 0.025,
    supportsBatch: false,
    batchDiscount: 0,
    supportsPromptCaching: false,
    contextWindow: 32_000,
    goodForTasks: ['chat', 'classification', 'summarisation', 'qa'],
  },

  // ── DeepSeek ─────────────────────────────────────────────────────────────────
  {
    provider: 'deepseek',
    modelId: 'deepseek-chat',
    displayName: 'DeepSeek Chat',
    qualityTier: 'mid',
    inputPricePerMillion: 0.14,
    outputPricePerMillion: 0.28,
    supportsBatch: false,
    batchDiscount: 0,
    supportsPromptCaching: false,
    contextWindow: 64_000,
    goodForTasks: ['chat', 'extraction', 'summarisation', 'qa'],
  },
  {
    provider: 'deepseek',
    modelId: 'deepseek-coder',
    displayName: 'DeepSeek Coder',
    qualityTier: 'mid',
    inputPricePerMillion: 0.14,
    outputPricePerMillion: 0.28,
    supportsBatch: false,
    batchDiscount: 0,
    supportsPromptCaching: false,
    contextWindow: 128_000,
    goodForTasks: ['code_generation'],
  },

  // ── Groq / Llama ─────────────────────────────────────────────────────────────
  {
    provider: 'groq',
    modelId: 'llama-3.1-70b',
    displayName: 'Llama 3.1 70B (Groq)',
    qualityTier: 'mid',
    inputPricePerMillion: 0.59,
    outputPricePerMillion: 0.79,
    supportsBatch: false,
    batchDiscount: 0,
    supportsPromptCaching: false,
    contextWindow: 131_072,
    goodForTasks: ['chat', 'code_generation', 'extraction', 'summarisation', 'rag', 'qa'],
  },
  {
    provider: 'groq',
    modelId: 'llama-3.1-8b',
    displayName: 'Llama 3.1 8B (Groq)',
    qualityTier: 'small',
    inputPricePerMillion: 0.05,
    outputPricePerMillion: 0.08,
    supportsBatch: false,
    batchDiscount: 0,
    supportsPromptCaching: false,
    contextWindow: 131_072,
    goodForTasks: ['chat', 'classification', 'summarisation', 'qa'],
  },
];

// ── Helper functions ──────────────────────────────────────────────────────────

export function getModel(provider: Provider, modelId: string): ModelPricing | undefined {
  return MODELS.find((m) => m.provider === provider && m.modelId === modelId);
}

export function getModelsByProvider(provider: Provider): ModelPricing[] {
  return MODELS.filter((m) => m.provider === provider);
}

/**
 * Returns models cheaper than `model` whose quality tier is acceptable under
 * `qualityRequirement`.
 *
 * - 'frontier'   → only frontier-tier models
 * - 'good_enough' → frontier or mid
 * - 'cheapest'   → all tiers
 *
 * Results are sorted by total (input + output) price ascending.
 */
export function getCheaperAlternatives(
  model: ModelPricing,
  qualityRequirement: 'frontier' | 'good_enough' | 'cheapest',
): ModelPricing[] {
  const acceptableTiers: QualityTier[] =
    qualityRequirement === 'frontier'
      ? ['frontier']
      : qualityRequirement === 'good_enough'
      ? ['frontier', 'mid']
      : ['frontier', 'mid', 'small'];

  const currentTotal = model.inputPricePerMillion + model.outputPricePerMillion;

  return MODELS.filter((m) => {
    if (m.modelId === model.modelId && m.provider === model.provider) return false;
    if (!acceptableTiers.includes(m.qualityTier)) return false;
    const total = m.inputPricePerMillion + m.outputPricePerMillion;
    return total < currentTotal;
  }).sort(
    (a, b) =>
      a.inputPricePerMillion + a.outputPricePerMillion -
      (b.inputPricePerMillion + b.outputPricePerMillion),
  );
}
