import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { getServiceSupabase } from '@/src/lib/supabase';

// NOTE: In-memory rate limiting resets on server restart and does not work
// across multiple instances. For production, use Redis or Upstash.
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

const MAX_REQUESTS_PER_HOUR = 5;
const ONE_HOUR_MS = 60 * 60 * 1000;

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
    req.headers.get('x-real-ip') ??
    'unknown'
  );
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + ONE_HOUR_MS });
    return true;
  }

  if (entry.count >= MAX_REQUESTS_PER_HOUR) {
    return false;
  }

  entry.count += 1;
  return true;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: 'RATE_LIMIT_EXCEEDED', message: 'Max 5 submissions per hour per IP.' },
      { status: 429 },
    );
  }

  let body: {
    email?: unknown;
    reportId?: unknown;
    companyName?: unknown;
    role?: unknown;
    spendBand?: unknown;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 });
  }

  const { email, reportId, companyName, role, spendBand } = body ?? {};

  if (typeof email !== 'string' || !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: 'INVALID_EMAIL', message: 'A valid email address is required.' },
      { status: 400 },
    );
  }

  if (typeof reportId !== 'string' || reportId.trim().length === 0) {
    return NextResponse.json(
      { error: 'MISSING_REPORT_ID', message: 'reportId is required.' },
      { status: 400 },
    );
  }

  const db = getServiceSupabase();
  const { error: dbError } = await db.from('leads').insert({
    report_id: reportId,
    email,
    company_name: typeof companyName === 'string' ? companyName : null,
    role: typeof role === 'string' ? role : null,
    spend_band: typeof spendBand === 'string' ? spendBand : null,
  });

  if (dbError) {
    console.error('[leads] Supabase insert error:', dbError);
    return NextResponse.json({ error: 'DB_ERROR', message: dbError.message }, { status: 500 });
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://tokensaver.app';
  const reportUrl = `${appUrl}/report/${reportId}`;

  try {
    await resend.emails.send({
      from: 'TokenSaver <noreply@tokensaver.app>',
      to: email,
      subject: 'Your TokenSaver report is ready',
      html: `<p>Your cost optimisation report is ready. <a href="${reportUrl}">View your report</a></p>`,
    });
  } catch (err) {
    // Email failure is non-fatal — lead is already captured.
    console.error('[leads] Resend error:', err);
  }

  return NextResponse.json({ success: true }, { status: 200 });
}
