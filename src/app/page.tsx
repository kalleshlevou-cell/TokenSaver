"use client";

// Prevent static prerendering — this page uses nanoid (crypto) and localStorage
// which are only available at runtime, not during Next.js build-time prerender.
export const dynamic = 'force-dynamic';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WorkloadForm, emptyLine, LS_KEY } from "@/components/WorkloadForm";
import type { WorkloadLine } from "@/src/lib/cost-engine";
import type { IntakeOutput } from "@/src/lib/intake-schema";
import { nanoid } from "nanoid";

const MAX_CHARS = 2000;

export default function HomePage() {
  const router = useRouter();

  // Plain-English intake state
  const [description, setDescription] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiUnavailable, setAiUnavailable] = useState(false);
  const [aiResult, setAiResult] = useState<IntakeOutput | null>(null);

  // Workload form state — lazy initializer reads localStorage once on mount
  const [workloads, setWorkloads] = useState<WorkloadLine[]>(() => {
    try {
      const saved =
        typeof window !== "undefined" ? localStorage.getItem(LS_KEY) : null;
      if (saved) {
        const parsed = JSON.parse(saved) as WorkloadLine[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore parse errors
    }
    return [emptyLine()];
  });

  // Calculate state
  const [calcLoading, setCalcLoading] = useState(false);
  const [calcError, setCalcError] = useState<string | null>(null);

  async function handleAnalyse() {
    if (!description.trim()) return;
    setAiLoading(true);
    setAiError(null);
    setAiUnavailable(false);
    setAiResult(null);

    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });

      if (res.status === 503) {
        setAiUnavailable(true);
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error((data as { message?: string }).message ?? `Error ${res.status}`);
      }

      const data = (await res.json()) as IntakeOutput;
      setAiResult(data);
    } catch (err) {
      if (aiUnavailable) return;
      setAiError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setAiLoading(false);
    }
  }

  function applyAiResult() {
    if (!aiResult) return;
    const lines: WorkloadLine[] = aiResult.workloads.map((w) => ({
      id: nanoid(8),
      provider: w.provider,
      modelId: w.modelId,
      requestsPerMonth: w.requestsPerMonth,
      avgInputTokens: w.avgInputTokens,
      avgOutputTokens: w.avgOutputTokens,
      taskType: w.taskType,
      qualityRequirement: w.qualityRequirement,
      repeatedPrefixPercent: w.repeatedPrefixPercent,
      batchablePercent: w.batchablePercent,
    }));
    setWorkloads(lines);
    setAiResult(null);
  }

  async function handleCalculate() {
    setCalcLoading(true);
    setCalcError(null);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workloads }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error((data as { message?: string }).message ?? `Error ${res.status}`);
      }

      const { id } = await res.json() as { id: string };
      router.push(`/report/${id}`);
    } catch (err) {
      setCalcError(err instanceof Error ? err.message : "Could not generate report.");
      setCalcLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold tracking-tight">TokenSaver</h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Find out what your LLM bill should actually be. Paste your workload below and
            see instant savings across model switching, caching, batching, and routing.
          </p>
        </div>

        {/* Plain-English Intake */}
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-semibold">Describe your LLM workload</h2>
          <div className="space-y-1.5">
            <div className="relative">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value.slice(0, MAX_CHARS))}
                placeholder="e.g. We use GPT-4o for customer support chat, about 50k requests/month with 500 input tokens and 200 output tokens each. We also use Claude Haiku for classification at 1M requests/month."
                rows={4}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm resize-none focus:outline-none focus:ring-1 focus:ring-ring"
              />
              <span className="absolute bottom-2 right-3 text-xs text-muted-foreground">
                {description.length}/{MAX_CHARS}
              </span>
            </div>
          </div>

          <Button
            onClick={handleAnalyse}
            disabled={aiLoading || !description.trim()}
            className="w-full sm:w-auto"
          >
            {aiLoading ? "Analysing…" : "Analyse with AI"}
          </Button>

          {aiError && (
            <p className="text-sm text-destructive">{aiError}</p>
          )}

          {aiUnavailable && (
            <div className="rounded-md border border-amber-300 bg-amber-50 dark:bg-amber-950 dark:border-amber-700 p-3 text-sm text-amber-800 dark:text-amber-200">
              AI analysis is temporarily unavailable. Please fill in the workload form manually below.
            </div>
          )}

          {/* AI result preview */}
          {aiResult && (
            <div className="space-y-3">
              <p className="text-sm font-medium">
                Extracted {aiResult.workloads.length} workload{aiResult.workloads.length !== 1 ? "s" : ""}:
              </p>
              {aiResult.inferenceNotes && (
                <p className="text-xs text-muted-foreground italic">{aiResult.inferenceNotes}</p>
              )}
              <div className="space-y-2">
                {aiResult.workloads.map((w, i) => (
                  <div
                    key={i}
                    className="flex flex-wrap gap-2 items-center text-sm bg-muted rounded-md px-3 py-2"
                  >
                    <span className="font-medium">{w.modelId}</span>
                    <span className="text-muted-foreground">
                      {w.requestsPerMonth.toLocaleString()} req/mo
                    </span>
                    <span className="text-muted-foreground">
                      {w.avgInputTokens} in / {w.avgOutputTokens} out tokens
                    </span>
                    {w.isInferred && (
                      <Badge variant="secondary" className="text-xs">inferred</Badge>
                    )}
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={applyAiResult}>
                  Use these values
                </Button>
                <Button size="sm" variant="outline" onClick={() => setAiResult(null)}>
                  Edit manually
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* Manual Workload Form */}
        <div className="space-y-4">
          <h2 className="text-base font-semibold">Workload details</h2>
          <WorkloadForm workloads={workloads} onChange={setWorkloads} />
        </div>

        {/* Calculate CTA */}
        <div className="space-y-3">
          {calcError && (
            <p className="text-sm text-destructive text-center">{calcError}</p>
          )}
          <Button
            size="lg"
            className="w-full text-base"
            onClick={handleCalculate}
            disabled={calcLoading || workloads.length === 0}
          >
            {calcLoading ? "Generating report…" : "Calculate My Savings →"}
          </Button>
        </div>
      </div>
    </main>
  );
}
