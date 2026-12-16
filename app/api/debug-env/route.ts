import { NextResponse } from 'next/server';

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const openai = process.env.OPENAI_API_KEY;

  // Test Supabase connection
  let supabaseTest = 'not tested';
  if (url && service) {
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const db = createClient(url, service);
      const { error } = await db.from('reports').select('id').limit(1);
      supabaseTest = error ? `ERROR: ${error.message}` : 'connected ok';
    } catch (e) {
      supabaseTest = `THREW: ${e instanceof Error ? e.message : String(e)}`;
    }
  }

  return NextResponse.json({
    NEXT_PUBLIC_SUPABASE_URL: url ? url.slice(0, 30) + '...' : 'MISSING',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: anon ? 'SET (length ' + anon.length + ')' : 'MISSING',
    SUPABASE_SERVICE_ROLE_KEY: service ? 'SET (length ' + service.length + ')' : 'MISSING',
    OPENAI_API_KEY: openai ? 'SET (length ' + openai.length + ')' : 'MISSING',
    supabaseConnectionTest: supabaseTest,
  });
}
