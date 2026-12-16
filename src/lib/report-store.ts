import { nanoid } from 'nanoid';
import type { WorkloadLine, ReportResult } from './cost-engine';

// ── In-memory fallback store ──────────────────────────────────────────────────
// Used when Supabase env vars are not configured. Reports survive for the
// lifetime of the serverless instance (typically minutes on Vercel).
// For persistence across requests, configure NEXT_PUBLIC_SUPABASE_URL,
// NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY.

const memoryStore = new Map<string, { workload_data: WorkloadLine[]; results_data: ReportResult }>();

function isSupabaseConfigured(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export async function saveReport(workloads: WorkloadLine[], results: ReportResult): Promise<string> {
  const id = nanoid(10);

  if (!isSupabaseConfigured()) {
    // Fallback: store in memory
    memoryStore.set(id, { workload_data: workloads, results_data: results });
    return id;
  }

  // Lazy import so the module loads fine even without env vars at build time
  const { getServiceSupabase } = await import('./supabase');
  const db = getServiceSupabase();
  const { error } = await db.from('reports').insert({
    id,
    workload_data: workloads,
    results_data: results,
  });
  if (error) throw error;
  return id;
}

export async function getReport(id: string): Promise<{
  workload_data: WorkloadLine[];
  results_data: ReportResult;
} | null> {
  // Check memory store first (covers the no-Supabase case and same-instance reads)
  const mem = memoryStore.get(id);
  if (mem) return mem;

  if (!isSupabaseConfigured()) {
    return null;
  }

  const { supabase } = await import('./supabase');
  const { data, error } = await supabase.from('reports').select('*').eq('id', id).single();
  if (error) return null;
  return data;
}
