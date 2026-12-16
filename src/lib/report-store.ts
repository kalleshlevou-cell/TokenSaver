import { nanoid } from 'nanoid';
import { getServiceSupabase, supabase } from './supabase';
import type { WorkloadLine, ReportResult } from './cost-engine';

export async function saveReport(workloads: WorkloadLine[], results: ReportResult): Promise<string> {
  const id = nanoid(10);
  const db = getServiceSupabase();
  const { error } = await db.from('reports').insert({
    id,
    workload_data: workloads,
    results_data: results,
  });
  if (error) throw error;
  return id;
}

export async function getReport(id: string) {
  const { data, error } = await supabase.from('reports').select('*').eq('id', id).single();
  if (error) return null;
  return data;
}
