import { NextResponse } from 'next/server';

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const openai = process.env.OPENAI_API_KEY;

  // Test Supabase insert
  let insertTest = 'not tested';
  if (url && (service || anon)) {
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const key = service ?? anon!;
      const db = createClient(url, key);
      const { error } = await db.from('reports').insert({
        id: 'test-debug-456',
        workload_data: [],
        results_data: {},
      });
      if (error) {
        insertTest = `ERROR: ${error.message}`;
      } else {
        await db.from('reports').delete().eq('id', 'test-debug-456');
        insertTest = 'INSERT OK';
      }
    } catch (e) {
      insertTest = `THREW: ${e instanceof Error ? e.message : String(e)}`;
    }
  }

  // Test OpenAI key
  let openaiTest = 'not tested';
  if (openai) {
    try {
      const OpenAI = (await import('openai')).default;
      const client = new OpenAI({ apiKey: openai });
      const res = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: 'say ok' }],
        max_tokens: 5,
      });
      openaiTest = res.choices[0]?.message?.content ?? 'no response';
    } catch (e) {
      openaiTest = `ERROR: ${e instanceof Error ? e.message : String(e)}`;
    }
  }

  return NextResponse.json({
    SERVICE_KEY_LENGTH: service?.length ?? 0,
    ANON_KEY_LENGTH: anon?.length ?? 0,
    OPENAI_KEY_LENGTH: openai?.length ?? 0,
    insertTest,
    openaiTest,
  });
}
