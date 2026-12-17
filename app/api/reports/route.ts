import { NextRequest, NextResponse } from 'next/server';
import { calculateCosts } from '@/src/lib/cost-engine';
import type { WorkloadLine } from '@/src/lib/cost-engine';
import { nanoid } from 'nanoid';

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

  // Encode report data into the ID so no database is needed.
  // The report page decodes it directly from the URL.
  const id = nanoid(6);
  const payload = { id, workloads, results };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');

  // Try to save to Supabase in background (non-fatal)
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (url && key) {
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const db = createClient(url, key);
      await db.from('reports').insert({ id, workload_data: workloads, results_data: results });
    } catch {
      // ignore — encoded URL is the source of truth
    }
  }

  // Return both the short id and the encoded data
  return NextResponse.json({ id: encoded }, { status: 201 });
}
