import { NextResponse } from 'next/server';

// Temporary debug endpoint — shows which env vars are present (not their values)
// DELETE THIS FILE before submitting your assignment
export async function GET() {
  return NextResponse.json({
    OPENAI_API_KEY: !!process.env.OPENAI_API_KEY,
    OPENAI_API_KEY_length: process.env.OPENAI_API_KEY?.length ?? 0,
    NEXT_PUBLIC_SUPABASE_URL: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NODE_ENV: process.env.NODE_ENV,
  });
}
