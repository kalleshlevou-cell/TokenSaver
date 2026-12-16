"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from "recharts";

interface SavingsByLever {
  downgrade: number;
  caching: number;
  batch: number;
  routing: number;
  committedCapacity: number;
}

interface Props {
  savingsByLever: SavingsByLever;
}

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

const LEVER_LABELS: Record<keyof SavingsByLever, string> = {
  downgrade: "Downgrade",
  caching: "Caching",
  batch: "Batch",
  routing: "Routing",
  committedCapacity: "Committed Capacity",
};

export function SavingsChart({ savingsByLever }: Props) {
  const data = (Object.keys(savingsByLever) as Array<keyof SavingsByLever>)
    .map((key) => ({
      lever: LEVER_LABELS[key],
      savings: savingsByLever[key],
    }))
    .filter((d) => d.savings > 0)
    .sort((a, b) => b.savings - a.savings);

  if (data.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-8">
        No savings opportunities found for this workload.
      </p>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 20, right: 20, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis
          dataKey="lever"
          tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
        />
        <YAxis
          tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
          tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
        />
        <Tooltip
          formatter={(value) => [fmt(Number(value)), "Monthly savings"]}
          contentStyle={{
            background: "hsl(var(--popover))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "var(--radius)",
            color: "hsl(var(--popover-foreground))",
          }}
        />
        <Bar dataKey="savings" fill="hsl(142 76% 36%)" radius={[4, 4, 0, 0]}>
          <LabelList
            dataKey="savings"
            position="top"
            formatter={(v) => fmt(Number(v))}
            style={{ fontSize: 11, fill: "hsl(var(--foreground))" }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
