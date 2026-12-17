import { nanoid } from 'nanoid';
import type { WorkloadLine, ReportResult } from './cost-engine';

// ── In-memory store ───────────────────────────────────────────────────────────
// Always used as primary store. Reports live for the lifetime of the
// serverless instance. Supabase is used as a secondary persistent store
// when it is reachable — if it fails, we silently continue with memory only.

const memoryStore = new Map<string, { workload_data: WorkloadLine[]; results_data: ReportResult }>();

export async function saveReport(workloads: WorkloadLine[], results: ReportResult): Promise<string> {
  const id = nanoid(10);

  // Always save to memory first — this guarantees the report page works
  // even if Supabase is unavailable or misconfigured.
  memoryStore.set(id, { workload_data: workloads, results_data: results });

  // Try Supabase in the background for persistence (non-fatal if it fails)
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (url && key) {
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const db = createClient(url, key);
      await db.from('reports').insert({
        id,
        workload_data: workloads,
        results_data: results,
      });
    } catch {
      // Supabase failed — memory store is still valid, continue silently
    }
  }

  return id;
}

export async function getReport(id: string): Promise<{
  workload_data: WorkloadLine[];
  results_data: ReportResult;
} | null> {
  // Check memory store first (fast path, always works)
  const mem = memoryStore.get(id);
  if (mem) return mem;

  // Try Supabase if memory miss (e.g. different serverless instance)
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (url && key) {
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const db = createClient(url, key);
      const { data } = await db.from('reports').select('*').eq('id', id).single();
      if (data) return data;
    } catch {
      // ignore
    }
  }

  return null;
}
