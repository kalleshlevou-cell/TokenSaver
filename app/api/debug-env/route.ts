import { NextResponse } from 'next/server';

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const openai = process.env.OPENAI_API_KEY;

  // Test Supabase insert
  let insertTest = 'not tested';
  if (url && service) {
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const db = createClient(url, service);
      const { error } = await db.from('reports').insert({
        id: 'test-debug-123',
        workload_data: [],
        results_data: {},
      });
      if (error) {
        insertTest = `INSERT ERROR: ${error.message} (code: ${error.code})`;
      } else {
        // clean up
        await db.from('reports').delete().eq('id', 'test-debug-123');
        insertTest = 'INSERT OK';
      }
    } catch (e) {
      insertTest = `THREW: ${e instanceof Error ? e.message : String(e)}`;
    }
  }

  return NextResponse.json({
    SUPABASE_URL: url ? url.slice(0, 40) : 'MISSING',
    SERVICE_KEY_LENGTH: service?.length ?? 0,
    ANON_KEY_LENGTH: anon?.length ?? 0,
    OPENAI_SET: !!openai,
    insertTest,
  });
}
