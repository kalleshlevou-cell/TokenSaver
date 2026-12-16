import { NextRequest, NextResponse } from 'next/server';
import { calculateCosts } from '@/src/lib/cost-engine';
import { saveReport } from '@/src/lib/report-store';
import type { WorkloadLine } from '@/src/lib/cost-engine';

export async function POST(req: NextRequest) {
  let body: { workloads?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 });
  }

  const workloads = body?.workloads;
  if (!Array.isArray(workloads) || workloads.length === 0) {
    return NextResponse.json(
      { error: 'MISSING_WORKLOADS', message: 'body.workloads must be a non-empty array.' },
      { status: 400 },
    );
  }

  let results;
  try {
    results = calculateCosts(workloads as WorkloadLine[]);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Calculation failed.';
    return NextResponse.json({ error: 'CALC_ERROR', message }, { status: 422 });
  }

  let id: string;
  try {
    id = await saveReport(workloads as WorkloadLine[], results);
  } catch (err) {
    console.error('[reports] saveReport error:', err);
    return NextResponse.json({ error: 'DB_ERROR', message: 'Failed to save report.' }, { status: 500 });
  }

  return NextResponse.json({ id }, { status: 201 });
}
