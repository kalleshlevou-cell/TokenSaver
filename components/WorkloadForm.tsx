"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getModelsByProvider } from "@/src/lib/pricing-data";
import type { Provider, TaskType } from "@/src/lib/pricing-data";
import type { WorkloadLine } from "@/src/lib/cost-engine";
import { Trash2 } from "lucide-react";
import { nanoid } from "nanoid";

const PROVIDERS: { value: Provider; label: string }[] = [
  { value: "openai", label: "OpenAI" },
  { value: "anthropic", label: "Anthropic" },
  { value: "google", label: "Google Gemini" },
  { value: "mistral", label: "Mistral" },
  { value: "deepseek", label: "DeepSeek" },
  { value: "groq", label: "Groq / Llama" },
];

const TASK_TYPES: { value: TaskType; label: string }[] = [
  { value: "chat", label: "Chat" },
  { value: "classification", label: "Classification" },
  { value: "extraction", label: "Extraction" },
  { value: "summarisation", label: "Summarisation" },
  { value: "code_generation", label: "Code Generation" },
  { value: "rag", label: "RAG" },
  { value: "qa", label: "Q&A" },
  { value: "agentic", label: "Agentic" },
];

const QUALITY_OPTIONS = [
  { value: "frontier", label: "Must stay frontier" },
  { value: "good_enough", label: "Good enough is fine" },
  { value: "cheapest", label: "Cheapest that works" },
];

const LS_KEY = "tokensaver-workloads";

function emptyLine(): WorkloadLine {
  // nanoid uses crypto — safe in browser and Node 16+, but guard for SSR edge cases
  const id = typeof crypto !== 'undefined' ? nanoid(8) : Math.random().toString(36).slice(2, 10);
  return {
    id,
    provider: "openai",
    modelId: "gpt-4o",
    requestsPerMonth: 10000,
    avgInputTokens: 500,
    avgOutputTokens: 200,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixPercent: 0,
    batchablePercent: 0,
  };
}

interface Props {
  workloads: WorkloadLine[];
  onChange: (workloads: WorkloadLine[]) => void;
}

export function WorkloadForm({ workloads, onChange }: Props) {
  // Persist to localStorage whenever workloads change
  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(workloads));
    } catch {
      // ignore storage errors
    }
  }, [workloads]);

  function update(id: string, patch: Partial<WorkloadLine>) {
    onChange(
      workloads.map((w) => {
        if (w.id !== id) return w;
        const updated = { ...w, ...patch };
        // If provider changed, reset modelId to first model for that provider
        if (patch.provider && patch.provider !== w.provider) {
          const models = getModelsByProvider(patch.provider);
          updated.modelId = models[0]?.modelId ?? w.modelId;
        }
        return updated;
      })
    );
  }

  function remove(id: string) {
    onChange(workloads.filter((w) => w.id !== id));
  }

  function addLine() {
    onChange([...workloads, emptyLine()]);
  }

  return (
    <div className="space-y-4">
      {workloads.map((w, idx) => {
        const providerModels = getModelsByProvider(w.provider);
        // Use stable index-based IDs for htmlFor/id pairs to avoid hydration
        // mismatches. nanoid generates different values on server vs client,
        // but the array index is identical on both sides.
        const fid = `wl${idx}`;
        return (
          <Card key={w.id} className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-muted-foreground">
                Workload {idx + 1}
              </span>
              {workloads.length > 1 && (
                <button
                  type="button"
                  onClick={() => remove(w.id)}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                  aria-label="Remove workload"
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Provider */}
              <div className="space-y-1.5">
                <Label htmlFor={`provider-${fid}`}>Provider</Label>
                <select
                  id={`provider-${fid}`}
                  value={w.provider}
                  onChange={(e) => update(w.id, { provider: e.target.value as Provider })}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  {PROVIDERS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Model */}
              <div className="space-y-1.5">
                <Label htmlFor={`model-${fid}`}>Model</Label>
                <select
                  id={`model-${fid}`}
                  value={w.modelId}
                  onChange={(e) => update(w.id, { modelId: e.target.value })}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  {providerModels.map((m) => (
                    <option key={m.modelId} value={m.modelId}>
                      {m.displayName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Task type */}
              <div className="space-y-1.5">
                <Label htmlFor={`task-${fid}`}>Task type</Label>
                <select
                  id={`task-${fid}`}
                  value={w.taskType}
                  onChange={(e) => update(w.id, { taskType: e.target.value as TaskType })}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  {TASK_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Requests/month */}
              <div className="space-y-1.5">
                <Label htmlFor={`req-${fid}`}>Requests / month</Label>
                <Input
                  id={`req-${fid}`}
                  type="number"
                  min={1}
                  value={w.requestsPerMonth}
                  onChange={(e) =>
                    update(w.id, { requestsPerMonth: Math.max(1, Number(e.target.value)) })
                  }
                />
              </div>

              {/* Avg input tokens */}
              <div className="space-y-1.5">
                <Label htmlFor={`inp-${fid}`}>Avg input tokens</Label>
                <Input
                  id={`inp-${fid}`}
                  type="number"
                  min={1}
                  value={w.avgInputTokens}
                  onChange={(e) =>
                    update(w.id, { avgInputTokens: Math.max(1, Number(e.target.value)) })
                  }
                />
              </div>

              {/* Avg output tokens */}
              <div className="space-y-1.5">
                <Label htmlFor={`out-${fid}`}>Avg output tokens</Label>
                <Input
                  id={`out-${fid}`}
                  type="number"
                  min={1}
                  value={w.avgOutputTokens}
                  onChange={(e) =>
                    update(w.id, { avgOutputTokens: Math.max(1, Number(e.target.value)) })
                  }
                />
              </div>

              {/* Quality requirement */}
              <div className="space-y-1.5">
                <Label htmlFor={`quality-${fid}`}>Quality requirement</Label>
                <select
                  id={`quality-${fid}`}
                  value={w.qualityRequirement}
                  onChange={(e) =>
                    update(w.id, {
                      qualityRequirement: e.target.value as WorkloadLine["qualityRequirement"],
                    })
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  {QUALITY_OPTIONS.map((q) => (
                    <option key={q.value} value={q.value}>
                      {q.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <Label>% repeated prefix (caching)</Label>
                  <span className="font-medium">{w.repeatedPrefixPercent}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={w.repeatedPrefixPercent}
                  onChange={(e) =>
                    update(w.id, { repeatedPrefixPercent: Number(e.target.value) })
                  }
                  className="w-full accent-primary"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <Label>% can wait 24h (batch)</Label>
                  <span className="font-medium">{w.batchablePercent}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={w.batchablePercent}
                  onChange={(e) =>
                    update(w.id, { batchablePercent: Number(e.target.value) })
                  }
                  className="w-full accent-primary"
                />
              </div>
            </div>
          </Card>
        );
      })}

      <Button type="button" variant="outline" onClick={addLine} className="w-full">
        + Add Workload Line
      </Button>
    </div>
  );
}

export { emptyLine, LS_KEY };
