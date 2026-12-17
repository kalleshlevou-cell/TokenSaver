import { NextRequest, NextResponse } from 'next/server';
import { IntakeOutputSchema } from '@/src/lib/intake-schema';

// Priority order for LLM provider:
// 1. GROQ_API_KEY    — free at console.groq.com
// 2. GOOGLE_API_KEY  — free at aistudio.google.com/app/apikey
// 3. OPENAI_API_KEY  — paid, fallback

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
  if (entry.count >= MAX_REQUESTS_PER_HOUR) return false;
  entry.count += 1;
  return true;
}

const SYSTEM_PROMPT = `You are a cost analysis assistant. Extract LLM workload details from the user description.
Return ONLY a JSON object with this exact structure, no other text:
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
      "repeatedPrefixPercent": number between 0 and 100,
      "batchablePercent": number between 0 and 100,
      "isInferred": true
    }
  ],
  "inferenceNotes": "brief note about what you inferred"
}
If multiple models or use cases are mentioned, create multiple workload entries.
For missing values use reasonable defaults and set isInferred to true.`;

async function callGroq(description: string): Promise<string> {
  const OpenAI = (await import('openai')).default;
  const client = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: 'https://api.groq.com/openai/v1',
  });
  const res = await client.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: description },
    ],
  });
  return res.choices[0]?.message?.content ?? '';
}

async function callGoogle(description: string): Promise<string> {
  const { GoogleGenerativeAI } = await import('@google/generative-ai');
  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  const result = await model.generateContent(
    `${SYSTEM_PROMPT}\n\nUser description: ${description}`
  );
  const text = result.response.text();
  // Strip markdown code fences if present
  return text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
}

async function callOpenAI(description: string): Promise<string> {
  const OpenAI = (await import('openai')).default;
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const res = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: description },
    ],
  });
  return res.choices[0]?.message?.content ?? '';
}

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
    return NextResponse.json({ error: 'MISSING_DESCRIPTION' }, { status: 400 });
  }

  if (description.length > MAX_CHARS) {
    return NextResponse.json({ error: 'INPUT_TOO_LONG' }, { status: 400 });
  }

  const groqKey = process.env.GROQ_API_KEY;
  const googleKey = process.env.GOOGLE_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (!groqKey && !googleKey && !openaiKey) {
    return NextResponse.json({ error: 'AI_UNAVAILABLE', fallback: true }, { status: 503 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);

  try {
    let raw = '';

    if (groqKey) {
      raw = await callGroq(description);
    } else if (googleKey) {
      raw = await callGoogle(description);
    } else {
      raw = await callOpenAI(description);
    }

    clearTimeout(timeout);

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return NextResponse.json({ error: 'AI_PARSE_ERROR' }, { status: 502 });
    }

    const result = IntakeOutputSchema.safeParse(parsed);
    if (!result.success) {
      return NextResponse.json({ error: 'AI_SCHEMA_MISMATCH', issues: result.error.issues }, { status: 502 });
    }

    return NextResponse.json(result.data, { status: 200 });
  } catch (err: unknown) {
    clearTimeout(timeout);
    console.error('[intake] LLM error:', err);
    return NextResponse.json({ error: 'AI_UNAVAILABLE', fallback: true }, { status: 503 });
  }
}
