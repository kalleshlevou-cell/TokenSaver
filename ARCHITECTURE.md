# Architecture

## System Diagram

```mermaid
graph TD
    Browser["Browser\n(Next.js App Router)"]

    Browser -->|POST description| Intake["/api/intake"]
    Browser -->|POST workloads| Reports["/api/reports"]
    Browser -->|POST email| Leads["/api/leads"]
    Browser -->|GET| OG["/api/og/[id]"]

    Intake -->|chat completion| OpenAI["OpenAI\n(GPT-4o-mini)"]
    Reports -->|INSERT report| Supabase["Supabase\n(Postgres)"]
    Leads -->|INSERT lead + send email| Supabase
    Leads -->|send email| Resend["Resend\n(email)"]
    OG -->|SELECT report| Supabase

    Browser -->|reads report by id| Supabase
```

## Data Flow

1. **Plain-English input** — The user types a description of their LLM usage into the intake form (e.g. "We use GPT-4o for customer support chat, about 50k requests a month, and Claude for document summarisation").

2. **GPT-4o-mini** — `POST /api/intake` sends the description to the OpenAI API with `response_format: { type: "json_object" }` and a structured system prompt. The response is a JSON object matching `IntakeOutputSchema`.

3. **Zod validation** — The raw JSON from the model is parsed with `IntakeOutputSchema.safeParse()`. If the schema check fails, the endpoint returns `502 AI_SCHEMA_MISMATCH`. This guards against hallucinated field names or wrong types without crashing the app.

4. **Form pre-fill** — The validated workload array is returned to the client and used to pre-populate the manual edit form. Users can review and correct inferred values before calculating.

5. **`calculateCosts()`** — Runs entirely client-side. For each workload line it computes: current monthly cost, savings from model downgrade, savings from prompt caching, savings from batch API, and total optimised cost.

6. **Supabase save** — `POST /api/reports` serialises the workloads and cost results to JSON and inserts one row into the `reports` table. The server uses the service-role key; the client never touches it.

7. **Shareable URL** — The report endpoint returns a `nanoid`-generated ID. The browser navigates to `/report/[id]`, which reads the report directly from Supabase using the anon key and renders the results with Recharts.

---

## Stack Justification

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 14 App Router | Co-located API routes, server components for the OG image, edge-ready. No separate backend process. |
| Language | TypeScript | Shared types between client and server (`WorkloadLine`, `ModelPricing`). Catches pricing formula bugs at compile time. |
| Styling | Tailwind CSS | Fast to iterate, no context-switching to CSS files, small production bundle. |
| Charts | Recharts | Declarative React API, good enough for simple bar charts, well-maintained. |
| Database | Supabase (Postgres) | Free tier, built-in auth and storage for future features, no connection management needed at MVP scale. |
| ORM | Supabase JS client | Thin typed wrapper — no Prisma migration overhead for a two-table schema. |
| Email | Resend | Simple REST API, generous free tier, good deliverability, React Email components if needed later. |
| LLM | OpenAI GPT-4o-mini | Cheapest model with reliable structured JSON output. See README trade-off #5. |
| Validation | Zod | Runtime schema enforcement at the AI output boundary and in API request bodies. |
| ID generation | nanoid | Shorter URLs than UUID, same collision resistance. See README trade-off #3. |
| Hosting | Vercel | Zero-config Next.js deploy, global CDN, serverless functions, free hobby tier. |

---

## LLM Cost and Latency Bounding

The intake API enforces four limits to keep LLM costs predictable and latency acceptable:

| Limit | Value | Mechanism |
|---|---|---|
| Input length | 2,000 characters | Checked before calling OpenAI; returns `400 INPUT_TOO_LONG` |
| Timeout | 10 seconds | `AbortController` passed to the OpenAI SDK; returns `503 AI_UNAVAILABLE` with `fallback: true` |
| Rate limit | 10 requests/hr/IP | In-memory Map; returns `429 RATE_LIMIT_EXCEEDED` |
| Model | `gpt-4o-mini` | $0.15/M input, $0.60/M output — worst-case call (2,000-char input ≈ 500 tokens, 300 output tokens) costs $0.000255 |

At the rate limit ceiling (10 req/hr/IP), one user's hourly LLM cost is capped at **$0.00255**.

---

## Scaling to 10,000 Reports per Day

The current MVP is not designed for this load, but the upgrade path is incremental:

1. **Vercel Edge Functions** — Move the OG image route to the Edge runtime for sub-100ms global response times. The intake and reports routes can stay as standard serverless functions.

2. **Supabase connection pooling** — Enable PgBouncer in Transaction mode in the Supabase dashboard. The JS client connects to the pooler URL (`*.pooler.supabase.com`). This handles burst write concurrency without hitting Postgres connection limits.

3. **CDN for OG images** — Add `Cache-Control: public, max-age=86400, stale-while-revalidate` to the OG image response. Vercel's CDN will serve cached images without hitting Supabase on repeat shares.

4. **Replace in-memory rate limiting with Redis** — At 10k reports/day, the app will run across multiple Vercel function instances. The in-memory Map is per-instance; replace it with Upstash Redis using `INCR` + `EXPIRE` on the IP key. Code change is ~20 lines.

5. **Read replicas** — If report reads dominate, enable Supabase read replicas to offload SELECT queries from the primary.
