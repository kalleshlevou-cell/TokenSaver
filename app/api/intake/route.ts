import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { IntakeOutputSchema } from '@/src/lib/intake-schema';

// NOTE: In-memory rate limiting resets on server restart and does not work
// across multiple instances. For production, use Redis or Upstash.
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

const MAX_CHARS = 2000;
const MAX_REQUESTS_PER_HOUR = 10;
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

const SYSTEM_PROMPT = `You are a cost analysis assistant. Extract LLM workload details from the user's description.
Return a JSON object with this exact structure:
{
  "workloads": [
    {
      "provider": "openai|anthropic|google|mistral|deepseek|groq",
      "modelId": "exact model id string",
      "requestsPerMonth": number,
      "avgInputTokens": number,
      "avgOutputTokens": number,
      "taskType": "chat|classification|extraction|summarisation|code_generation|rag|qa|agentic",
      "qualityRequirement": "frontier|good_enough|cheapest",
      "repeatedPrefixPercent": number 0-100,
      "batchablePercent": number 0-100,
      "isInferred": true if you estimated this value
    }
  ],
  "inferenceNotes": "brief note about what you inferred"
}
If the user mentions multiple models or use cases, create multiple workload entries.
For missing values, use reasonable defaults and mark isInferred: true.`;

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: 'RATE_LIMIT_EXCEEDED', message: 'Max 10 requests per hour per IP.' },
      { status: 429 },
    );
  }

  let body: { description?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 });
  }

  const description = body?.description;
  if (typeof description !== 'string' || description.trim().length === 0) {
    return NextResponse.json(
      { error: 'MISSING_DESCRIPTION', message: 'body.description must be a non-empty string.' },
      { status: 400 },
    );
  }

  if (description.length > MAX_CHARS) {
    return NextResponse.json(
      { error: 'INPUT_TOO_LONG', message: `Description must be ${MAX_CHARS} characters or fewer.` },
      { status: 400 },
    );
  }

  // If the API key is missing, return a graceful 503 so the UI falls back
  // to the manual form rather than showing a 500 error page.
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: 'AI_UNAVAILABLE', fallback: true }, { status: 503 });
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const completion = await client.chat.completions.create(
      {
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: description },
        ],
      },
      { signal: controller.signal },
    );

    clearTimeout(timeout);

    const raw = completion.choices[0]?.message?.content ?? '';
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return NextResponse.json({ error: 'AI_PARSE_ERROR', message: 'AI returned invalid JSON.' }, { status: 502 });
    }

    const result = IntakeOutputSchema.safeParse(parsed);
    if (!result.success) {
      return NextResponse.json(
        { error: 'AI_SCHEMA_MISMATCH', issues: result.error.issues },
        { status: 502 },
      );
    }

    return NextResponse.json(result.data, { status: 200 });
  } catch (err: unknown) {
    clearTimeout(timeout);
    const isAbort =
      err instanceof Error && (err.name === 'AbortError' || err.message.includes('abort'));
    if (isAbort) {
      return NextResponse.json({ error: 'AI_UNAVAILABLE', fallback: true }, { status: 503 });
    }
    console.error('[intake] OpenAI error:', err);
    return NextResponse.json({ error: 'AI_UNAVAILABLE', fallback: true }, { status: 503 });
  }
}
