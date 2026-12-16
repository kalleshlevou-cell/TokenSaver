"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";

const SPEND_BANDS = [
  { value: "under_500", label: "Under $500 / month" },
  { value: "500_5k", label: "$500 – $5k / month" },
  { value: "5k_50k", label: "$5k – $50k / month" },
  { value: "50k_500k", label: "$50k – $500k / month" },
  { value: "over_500k", label: "Over $500k / month" },
];

interface Props {
  reportId: string;
}

export function LeadCaptureForm({ reportId }: Props) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          reportId,
          companyName: company || undefined,
          role: role || undefined,
          spendBand: spendBand || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message ?? "Submission failed. Please try again.");
      }

      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <Card className="p-6 text-center space-y-2">
        <p className="text-lg font-semibold text-green-600">You&apos;re on the list! 🎉</p>
        <p className="text-sm text-muted-foreground">
          We&apos;ll email you when prices drop for your stack or when new savings opportunities appear.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h3 className="text-base font-semibold mb-4">Get notified when prices drop</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="lead-email">Email *</Label>
          <Input
            id="lead-email"
            type="email"
            required
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="lead-company">Company (optional)</Label>
            <Input
              id="lead-company"
              type="text"
              placeholder="Acme Inc."
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="lead-role">Role (optional)</Label>
            <Input
              id="lead-role"
              type="text"
              placeholder="CTO, Engineer, etc."
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="lead-spend">Monthly LLM spend (optional)</Label>
          <select
            id="lead-spend"
            value={spendBand}
            onChange={(e) => setSpendBand(e.target.value)}
            className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="">Select a range…</option>
            {SPEND_BANDS.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Submitting…" : "Notify me"}
        </Button>
      </form>
    </Card>
  );
}
