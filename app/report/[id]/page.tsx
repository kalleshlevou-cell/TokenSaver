"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SavingsChart } from "@/components/SavingsChart";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import type { ReportResult, LineResult } from "@/src/lib/cost-engine";
import Link from "next/link";

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD",
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(n);
}

function fmtRound(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD", maximumFractionDigits: 0,
  }).format(n);
}

export default function ReportPage() {
  const params = useParams();
  const id = params.id as string;

  // Decode report data from URL parameter outside of useEffect
  const decoded = (() => {
    try {
      // Use atob (browser-compatible) instead of Buffer (Node.js only)
      const json = decodeURIComponent(escape(atob(id.replace(/-/g, '+').replace(/_/g, '/'))));
      const payload = JSON.parse(json);
      return payload.results as ReportResult;
    } catch {
      return null;
    }
  })();

  const [results, setResults] = useState<ReportResult | null>(decoded);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (decoded) return; // already have data from URL
    // Fallback: fetch from server
    fetch(`/api/reports/${id}`)
      .then(r => r.json())
      .then(d => setResults(d.results))
      .catch(() => setError(true));
  }, [id, decoded]);

  if (error) {
    return (
      <main className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-lg font-semibold">Report not found</p>
          <Link href="/" className="text-primary underline">← Back to calculator</Link>
        </div>
      </main>
    );
  }

  if (!results) {
    return (
      <main className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <p className="text-muted-foreground">Loading report…</p>
      </main>
    );
  }

  const { totalCurrentCost, totalOptimisedCost, totalAnnualSavings, savingsByLever, lines } = results;
  const monthlySavings = totalCurrentCost - totalOptimisedCost;
  const isAlreadyLean = monthlySavings < 50;
  const bigSavings = monthlySavings > 1000;

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
        {/* Header */}
        <div className="text-center space-y-1">
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            ← Back to calculator
          </Link>
          <h1 className="text-3xl font-bold tracking-tight mt-3">Your Savings Report</h1>
        </div>

        {/* Hero */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-6 text-center space-y-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Current monthly spend</p>
            <p className="text-3xl font-bold text-orange-500">{fmt(totalCurrentCost)}</p>
          </Card>
          <Card className="p-6 text-center space-y-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Optimised monthly spend</p>
            <p className="text-3xl font-bold text-green-600">{fmt(totalOptimisedCost)}</p>
          </Card>
          <Card className="p-6 text-center space-y-1 border-2 border-green-500">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Annual savings</p>
            <p className="text-4xl font-black text-green-600">{fmtRound(totalAnnualSavings)}</p>
          </Card>
        </div>

        {/* CTA */}
        {bigSavings ? (
          <Card className="p-6 bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-950 dark:to-violet-950 border-indigo-200 space-y-3">
            <h2 className="text-lg font-semibold">Talk to Meterline — capture this saving</h2>
            <p className="text-sm text-muted-foreground">
              You could save <strong className="text-foreground">{fmtRound(monthlySavings)}/month</strong>. Meterline
              can help you lock in committed capacity discounts and automate routing across providers.
            </p>
            <a
              href="mailto:hello@meterline.com?subject=TokenSaver%20savings%20opportunity"
              className="inline-flex items-center justify-center rounded-md bg-indigo-600 text-white text-sm font-medium px-5 py-2.5 hover:bg-indigo-700 transition-colors"
            >
              Email hello@meterline.com →
            </a>
          </Card>
        ) : isAlreadyLean ? (
          <Card className="p-6 space-y-2">
            <p className="font-semibold">You&apos;re already running lean.</p>
            <p className="text-sm text-muted-foreground">
              We&apos;ll notify you when prices drop for your stack.
            </p>
          </Card>
        ) : null}

        {/* Chart */}
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-semibold">Savings by optimisation lever</h2>
          <SavingsChart savingsByLever={savingsByLever} />
        </Card>

        {/* Per-line breakdown */}
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-semibold">Per-workload breakdown</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 pr-4 font-medium">Workload</th>
                  <th className="pb-2 pr-4 font-medium">Current model</th>
                  <th className="pb-2 pr-4 font-medium">Recommended</th>
                  <th className="pb-2 pr-4 font-medium text-right">Monthly savings</th>
                  <th className="pb-2 font-medium">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {lines.map((line: LineResult, i: number) => (
                  <tr key={line.workloadId} className="py-2">
                    <td className="py-3 pr-4 font-medium">#{i + 1}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{line.currentModel.displayName}</td>
                    <td className="py-3 pr-4">
                      {line.recommendedModel.modelId !== line.currentModel.modelId ? (
                        <span className="text-green-600 font-medium">{line.recommendedModel.displayName}</span>
                      ) : (
                        <span className="text-muted-foreground">{line.recommendedModel.displayName}</span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-right font-medium text-green-600">{fmt(line.savings.total)}</td>
                    <td className="py-3 text-muted-foreground text-xs max-w-xs capitalize">{line.savingsReason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Top 3 alternatives */}
        <div className="space-y-4">
          <h2 className="text-base font-semibold">Top alternatives per workload</h2>
          {lines.map((line: LineResult, i: number) => (
            <details key={line.workloadId} className="group">
              <summary className="cursor-pointer list-none">
                <Card className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                  <span className="font-medium text-sm">Workload #{i + 1} — {line.currentModel.displayName}</span>
                  <span className="text-xs text-muted-foreground group-open:hidden">Show alternatives ▼</span>
                  <span className="text-xs text-muted-foreground hidden group-open:block">Hide ▲</span>
                </Card>
              </summary>
              <div className="mt-2 ml-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {line.topAlternatives.length === 0 ? (
                  <p className="text-sm text-muted-foreground col-span-3">No cheaper alternatives found.</p>
                ) : (
                  line.topAlternatives.map((alt) => (
                    <Card key={alt.model.modelId} className="p-4 space-y-1">
                      <p className="font-medium text-sm">{alt.model.displayName}</p>
                      <p className="text-sm text-green-600 font-medium">{fmt(alt.monthlyCost)}/mo</p>
                      <Badge variant="secondary" className="text-xs">{alt.model.qualityTier}</Badge>
                      <p className="text-xs text-muted-foreground">{alt.tradeoff}</p>
                    </Card>
                  ))
                )}
              </div>
            </details>
          ))}
        </div>

        {/* Lead capture */}
        <LeadCaptureForm reportId={id} />
      </div>
    </main>
  );
}
