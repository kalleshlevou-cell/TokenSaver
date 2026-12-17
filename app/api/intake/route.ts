import { NextRequest, NextResponse } from 'next/server';
import { IntakeOutputSchema } from '@/src/lib/intake-schema';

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

// ── Rule-based parser (works with no API key) ─────────────────────────────────

function extractNumber(text: string, patterns: RegExp[]): number | null {
  for (const pattern of patterns) {
    const m = text.match(pattern);
    if (m) {
      const raw = m[1].replace(/,/g, '');
      const n = parseFloat(raw);
      if (!isNaN(n)) {
        // handle k/m suffixes
        if (m[1].toLowerCase().endsWith('k')) return n * 1000;
        if (m[1].toLowerCase().endsWith('m')) return n * 1_000_000;
        return n;
      }
    }
  }
  return null;
}

function detectProvider(text: string): string {
  const t = text.toLowerCase();
  if (t.includes('claude') || t.includes('anthropic')) return 'anthropic';
  if (t.includes('gemini') || t.includes('google')) return 'google';
  if (t.includes('mistral')) return 'mistral';
  if (t.includes('deepseek')) return 'deepseek';
  if (t.includes('llama') || t.includes('groq')) return 'groq';
  return 'openai';
}

function detectModel(text: string, provider: string): string {
  const t = text.toLowerCase();
  if (provider === 'openai') {
    if (t.includes('gpt-4o-mini') || t.includes('4o mini')) return 'gpt-4o-mini';
    if (t.includes('gpt-4o') || t.includes('4o')) return 'gpt-4o';
    if (t.includes('o1-mini')) return 'o1-mini';
    if (t.includes('3.5') || t.includes('gpt-3.5')) return 'gpt-3.5-turbo';
    return 'gpt-4o';
  }
  if (provider === 'anthropic') {
    if (t.includes('haiku') && t.includes('3.5')) return 'claude-3-5-haiku';
    if (t.includes('haiku')) return 'claude-3-haiku';
    if (t.includes('sonnet')) return 'claude-3-5-sonnet';
    return 'claude-3-5-sonnet';
  }
  if (provider === 'google') {
    if (t.includes('flash')) return 'gemini-1.5-flash';
    if (t.includes('1.0') || t.includes('1.0-pro')) return 'gemini-1.0-pro';
    return 'gemini-1.5-pro';
  }
  if (provider === 'mistral') {
    if (t.includes('small')) return 'mistral-small';
    if (t.includes('7b')) return 'open-mistral-7b';
    return 'mistral-large';
  }
  if (provider === 'deepseek') {
    if (t.includes('coder')) return 'deepseek-coder';
    return 'deepseek-chat';
  }
  if (provider === 'groq') {
    if (t.includes('8b')) return 'llama-3.1-8b';
    return 'llama-3.1-70b';
  }
  return 'gpt-4o';
}

function detectTaskType(text: string): string {
  const t = text.toLowerCase();
  if (t.includes('classif') || t.includes('tag') || t.includes('label')) return 'classification';
  if (t.includes('summar')) return 'summarisation';
  if (t.includes('code') || t.includes('programm') || t.includes('develop')) return 'code_generation';
  if (t.includes('extract')) return 'extraction';
  if (t.includes('agent') || t.includes('multi-step') || t.includes('workflow')) return 'agentic';
  if (t.includes('rag') || t.includes('retrieval')) return 'rag';
  if (t.includes('q&a') || t.includes('question') || t.includes('answer')) return 'qa';
  return 'chat';
}

function detectQuality(text: string): string {
  const t = text.toLowerCase();
  if (t.includes('best') || t.includes('frontier') || t.includes('highest') || t.includes('gpt-4') || t.includes('claude 3.5 sonnet')) return 'frontier';
  if (t.includes('cheap') || t.includes('lowest cost') || t.includes('budget')) return 'cheapest';
  return 'good_enough';
}

function parseWithRules(description: string) {
  const text = description.toLowerCase();

  const requestsPerMonth = extractNumber(description, [
    /(\d[\d,.]*[km]?)\s*requests?\s*(?:per|\/)\s*month/i,
    /(\d[\d,.]*[km]?)\s*req(?:uests?)?\s*\/\s*mo/i,
    /(\d[\d,.]*[km]?)\s*calls?\s*(?:per|\/)\s*month/i,
    /(\d[\d,.]*[km]?)\s*(?:api\s*)?calls?\s*\/\s*mo/i,
    /about\s+(\d[\d,.]*[km]?)\s*(?:requests?|chats?|messages?)/i,
    /(\d[\d,.]*[km]?)\s*(?:requests?|chats?|messages?)\s*a\s*month/i,
  ]) ?? 10000;

  const avgInputTokens = extractNumber(description, [
    /(\d[\d,.]*[km]?)\s*input\s*tokens?/i,
    /input[:\s]+(\d[\d,.]*[km]?)\s*tokens?/i,
    /(\d[\d,.]*[km]?)\s*tokens?\s*(?:input|in\b)/i,
    /prompt[:\s]+(\d[\d,.]*[km]?)\s*tokens?/i,
  ]) ?? 500;

  const avgOutputTokens = extractNumber(description, [
    /(\d[\d,.]*[km]?)\s*output\s*tokens?/i,
    /output[:\s]+(\d[\d,.]*[km]?)\s*tokens?/i,
    /(\d[\d,.]*[km]?)\s*tokens?\s*(?:output|out\b)/i,
    /completion[:\s]+(\d[\d,.]*[km]?)\s*tokens?/i,
    /response[:\s]+(\d[\d,.]*[km]?)\s*tokens?/i,
  ]) ?? 200;

  const repeatedPrefixPercent =
    text.includes('system prompt') || text.includes('shared context') || text.includes('same prompt')
      ? 60 : 0;

  const batchablePercent =
    text.includes('batch') || text.includes('nightly') || text.includes('overnight') || text.includes('wait')
      ? 80 : 0;

  const provider = detectProvider(description);
  const modelId = detectModel(description, provider);
  const taskType = detectTaskType(description);
  const qualityRequirement = detectQuality(description);

  return {
    workloads: [{
      provider,
      modelId,
      requestsPerMonth,
      avgInputTokens,
      avgOutputTokens,
      taskType,
      qualityRequirement,
      repeatedPrefixPercent,
      batchablePercent,
      isInferred: true,
    }],
    inferenceNotes: 'Extracted using rule-based parser. Please review and adjust values.',
  };
}

// ── LLM call (optional, uses whatever key is available) ───────────────────────

async function callLLM(description: string): Promise<string | null> {
  const groqKey = process.env.GROQ_API_KEY;
  const googleKey = process.env.GOOGLE_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  const SYSTEM_PROMPT = `You are a cost analysis assistant. Extract LLM workload details from the user description.
Return ONLY a JSON object:
{
  "workloads": [{
    "provider": "openai|anthropic|google|mistral|deepseek|groq",
    "modelId": "model id string",
    "requestsPerMonth": number,
    "avgInputTokens": number,
    "avgOutputTokens": number,
    "taskType": "chat|classification|extraction|summarisation|code_generation|rag|qa|agentic",
    "qualityRequirement": "frontier|good_enough|cheapest",
    "repeatedPrefixPercent": number 0-100,
    "batchablePercent": number 0-100,
    "isInferred": true
  }],
  "inferenceNotes": "what you inferred"
}`;

  try {
    if (groqKey) {
      const OpenAI = (await import('openai')).default;
      const client = new OpenAI({ apiKey: groqKey, baseURL: 'https://api.groq.com/openai/v1' });
      const res = await client.chat.completions.create({
        model: 'llama-3.1-8b-instant',
        response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: description }],
      });
      return res.choices[0]?.message?.content ?? null;
    }

    if (googleKey) {
      const { GoogleGenerativeAI } = await import('@google/generative-ai');
      const genAI = new GoogleGenerativeAI(googleKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const result = await model.generateContent(`${SYSTEM_PROMPT}\n\nUser: ${description}`);
      const text = result.response.text().replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return text;
    }

    if (openaiKey) {
      const OpenAI = (await import('openai')).default;
      const client = new OpenAI({ apiKey: openaiKey });
      const res = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: description }],
      });
      return res.choices[0]?.message?.content ?? null;
    }
  } catch (e) {
    console.error('[intake] LLM call failed:', e);
  }

  return null;
}

// ── Route handler ─────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: 'RATE_LIMIT_EXCEEDED' }, { status: 429 });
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

  // Try LLM first, fall back to rule-based parser
  const llmRaw = await callLLM(description);

  if (llmRaw) {
    try {
      const parsed = JSON.parse(llmRaw);
      const result = IntakeOutputSchema.safeParse(parsed);
      if (result.success) {
        return NextResponse.json(result.data, { status: 200 });
      }
    } catch {
      // fall through to rule-based
    }
  }

  // Rule-based fallback — always works, no API key needed
  const ruleResult = parseWithRules(description);
  const validated = IntakeOutputSchema.safeParse(ruleResult);
  if (validated.success) {
    return NextResponse.json(validated.data, { status: 200 });
  }

  return NextResponse.json({ error: 'AI_UNAVAILABLE', fallback: true }, { status: 503 });
}
