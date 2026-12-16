// src/lib/cost-engine.ts
// Pure deterministic cost calculation — no LLM calls.

import {
  type Provider,
  type TaskType,
  type ModelPricing,
  MODELS,
  getModel,
  getCheaperAlternatives,
} from './pricing-data';

export type { Provider, TaskType, ModelPricing };

export interface WorkloadLine {
  id: string;
  provider: Provider;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: 'frontier' | 'good_enough' | 'cheapest';
  repeatedPrefixPercent: number;  // 0-100
  batchablePercent: number;       // 0-100
}

export interface LineResult {
  workloadId: string;
  currentModel: ModelPricing;
  recommendedModel: ModelPricing;
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  savings: {
    downgrade: number;
    caching: number;
    batch: number;
    routing: number;
    committedCapacity: number;
    total: number;
  };
  savingsReason: string;
  topAlternatives: Array<{ model: ModelPricing; monthlyCost: number; tradeoff: string }>;
}

export interface ReportResult {
  lines: LineResult[];
  totalCurrentCost: number;
  totalOptimisedCost: number;
  totalAnnualSavings: number;
  savingsByLever: {
    downgrade: number;
    caching: number;
    batch: number;
    routing: number;
    committedCapacity: number;
  };
}

// ── Internal helpers ──────────────────────────────────────────────────────────

function naiveMonthlyCost(
  model: ModelPricing,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number,
): number {
  const inputCost =
    (avgInputTokens * requestsPerMonth * model.inputPricePerMillion) / 1_000_000;
  const outputCost =
    (avgOutputTokens * requestsPerMonth * model.outputPricePerMillion) / 1_000_000;
  return inputCost + outputCost;
}

/**
 * Find the cheapest model in the acceptable quality tier that supports the
 * given task type. Falls back to the current model if nothing better is found.
 */
function pickRecommendedModel(
  currentModel: ModelPricing,
  qualityRequirement: 'frontier' | 'good_enough' | 'cheapest',
  taskType: TaskType,
): ModelPricing {
  const acceptableTiers =
    qualityRequirement === 'frontier'
      ? (['frontier'] as const)
      : qualityRequirement === 'good_enough'
      ? (['frontier', 'mid'] as const)
      : (['frontier', 'mid', 'small'] as const);

  const candidates = MODELS.filter(
    (m) =>
      (acceptableTiers as readonly string[]).includes(m.qualityTier) &&
      m.goodForTasks.includes(taskType),
  ).sort(
    (a, b) =>
      a.inputPricePerMillion + a.outputPricePerMillion -
      (b.inputPricePerMillion + b.outputPricePerMillion),
  );

  return candidates[0] ?? currentModel;
}

// ── Main export ───────────────────────────────────────────────────────────────

export function calculateCosts(workloads: WorkloadLine[]): ReportResult {
  const lineResults: LineResult[] = workloads.map((w) => {
    const currentModel = getModel(w.provider, w.modelId);
    if (!currentModel) {
      throw new Error(`Model not found: ${w.provider}/${w.modelId}`);
    }

    // ── Baseline ────────────────────────────────────────────────────────────
    const currentMonthlyCost = naiveMonthlyCost(
      currentModel,
      w.requestsPerMonth,
      w.avgInputTokens,
      w.avgOutputTokens,
    );

    // ── Lever 1 — DOWNGRADE ─────────────────────────────────────────────────
    const recommendedModel = pickRecommendedModel(
      currentModel,
      w.qualityRequirement,
      w.taskType,
    );

    const costAfterDowngrade = naiveMonthlyCost(
      recommendedModel,
      w.requestsPerMonth,
      w.avgInputTokens,
      w.avgOutputTokens,
    );

    const downgradeSavings = Math.max(0, currentMonthlyCost - costAfterDowngrade);

    // ── Lever 2 — CACHING ───────────────────────────────────────────────────
    // Applied to the recommended model's input price.
    let cachingSavings = 0;
    if (
      recommendedModel.supportsPromptCaching &&
      recommendedModel.cacheReadPricePerMillion !== undefined &&
      w.repeatedPrefixPercent > 0
    ) {
      const cachedFraction = w.repeatedPrefixPercent / 100;
      const priceDiff =
        recommendedModel.inputPricePerMillion - recommendedModel.cacheReadPricePerMillion;
      cachingSavings =
        (cachedFraction * w.avgInputTokens * w.requestsPerMonth * priceDiff) / 1_000_000;
      cachingSavings = Math.max(0, cachingSavings);
    }

    const costAfterCaching = costAfterDowngrade - cachingSavings;

    // ── Lever 3 — BATCH ─────────────────────────────────────────────────────
    let batchSavings = 0;
    if (recommendedModel.supportsBatch && w.batchablePercent > 0) {
      const batchFraction = w.batchablePercent / 100;
      batchSavings = batchFraction * costAfterCaching * recommendedModel.batchDiscount;
      batchSavings = Math.max(0, batchSavings);
    }

    const costAfterBatch = costAfterCaching - batchSavings;

    // ── Lever 4 — ROUTING ───────────────────────────────────────────────────
    // ASSUMPTION: 60/40 routing split, adjust based on your quality thresholds
    let routingSavings = 0;
    const smallModels = MODELS.filter(
      (m) => m.qualityTier === 'small' && m.goodForTasks.includes(w.taskType),
    ).sort(
      (a, b) =>
        a.inputPricePerMillion + a.outputPricePerMillion -
        (b.inputPricePerMillion + b.outputPricePerMillion),
    );

    if (smallModels.length > 0) {
      const smallModel = smallModels[0];
      const costOnRecommended = naiveMonthlyCost(
        recommendedModel,
        w.requestsPerMonth,
        w.avgInputTokens,
        w.avgOutputTokens,
      );
      const costOnSmall = naiveMonthlyCost(
        smallModel,
        w.requestsPerMonth,
        w.avgInputTokens,
        w.avgOutputTokens,
      );
      const routedCost = 0.6 * costOnSmall + 0.4 * costOnRecommended;
      routingSavings = Math.max(0, costOnRecommended - routedCost);
      // Cap so routing savings never exceed the remaining cost after caching+batch.
      // Without this cap, optimisedMonthlyCost can go negative when the routing
      // delta is larger than what's left after earlier levers have already reduced the base.
      routingSavings = Math.min(routingSavings, costAfterBatch);
    }

    const costAfterRouting = costAfterBatch - routingSavings;

    // ── Lever 5 — COMMITTED CAPACITY ────────────────────────────────────────
    // Source: Meterline committed capacity pricing
    const COMMITTED_CAPACITY_DISCOUNT = 0.20;
    const committedCapacitySavings = costAfterRouting * COMMITTED_CAPACITY_DISCOUNT;

    const optimisedMonthlyCost = costAfterRouting - committedCapacitySavings;

    // ── Build reason string ──────────────────────────────────────────────────
    const reasons: string[] = [];
    if (downgradeSavings > 0) {
      reasons.push(`switch to ${recommendedModel.displayName}`);
    }
    if (cachingSavings > 0) reasons.push('prompt caching');
    if (batchSavings > 0) reasons.push('batch API');
    if (routingSavings > 0) reasons.push('intelligent routing');
    if (committedCapacitySavings > 0) reasons.push('committed capacity');
    const savingsReason = reasons.length > 0 ? reasons.join(', ') : 'already optimal';

    // ── Top alternatives ─────────────────────────────────────────────────────
    const alternatives = getCheaperAlternatives(currentModel, w.qualityRequirement)
      .slice(0, 3)
      .map((m) => ({
        model: m,
        monthlyCost: naiveMonthlyCost(m, w.requestsPerMonth, w.avgInputTokens, w.avgOutputTokens),
        tradeoff:
          m.qualityTier === currentModel.qualityTier
            ? 'Same quality tier, lower price'
            : `Lower quality tier (${m.qualityTier})`,
      }));

    const totalSavings =
      downgradeSavings + cachingSavings + batchSavings + routingSavings + committedCapacitySavings;

    return {
      workloadId: w.id,
      currentModel,
      recommendedModel,
      currentMonthlyCost,
      optimisedMonthlyCost,
      savings: {
        downgrade: downgradeSavings,
        caching: cachingSavings,
        batch: batchSavings,
        routing: routingSavings,
        committedCapacity: committedCapacitySavings,
        total: totalSavings,
      },
      savingsReason,
      topAlternatives: alternatives,
    };
  });

  const totalCurrentCost = lineResults.reduce((s, r) => s + r.currentMonthlyCost, 0);
  const totalOptimisedCost = lineResults.reduce((s, r) => s + r.optimisedMonthlyCost, 0);
  const totalAnnualSavings = (totalCurrentCost - totalOptimisedCost) * 12;

  const savingsByLever = lineResults.reduce(
    (acc, r) => ({
      downgrade: acc.downgrade + r.savings.downgrade,
      caching: acc.caching + r.savings.caching,
      batch: acc.batch + r.savings.batch,
      routing: acc.routing + r.savings.routing,
      committedCapacity: acc.committedCapacity + r.savings.committedCapacity,
    }),
    { downgrade: 0, caching: 0, batch: 0, routing: 0, committedCapacity: 0 },
  );

  return {
    lines: lineResults,
    totalCurrentCost,
    totalOptimisedCost,
    totalAnnualSavings,
    savingsByLever,
  };
}
