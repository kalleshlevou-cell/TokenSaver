# TokenSaver

TokenSaver analyzes your LLM API workload and shows you exactly where you're overspending — then gives you a shareable report with specific, actionable savings recommendations. It's built for startup CTOs and ML engineers who are running $1k–$50k/month in LLM API costs and need to explain the bill to a VC or just cut it.

---

## Screenshots

![TokenSaver homepage — plain-English intake form](docs/screenshots/01-home.png)

![Cost breakdown results page with Recharts visualisation](docs/screenshots/02-results.png)

![Shareable report with savings summary and lead capture](docs/screenshots/03-report.png)

---

## Quick Start

```bash
git clone https://github.com/your-org/tokensaver.git
cd tokensaver
npm install
cp .env.example .env.local
# Fill in the required vars — see Environment Variables below
npm run dev
```

Open [http://https://token-saver-two.vercel.app](http://https://token-saver-two.vercel.app).

---

## Deploy to Vercel

1. Push the repo to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new).
3. Add all environment variables from `.env.example` in the Vercel project settings.
4. Click **Deploy**. Vercel auto-detects Next.js and sets the build command.

The app is deployed at **https://tokensaver.vercel.app** (placeholder — replace with your actual URL).

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `OPENAI_API_KEY` | ✅ | OpenAI API key used by the `/api/intake` endpoint to run GPT-4o-mini structured output. |
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabase project URL. Reports are stored in the `reports` table. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Supabase anon/public key. Used client-side to read reports by ID. |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Supabase service-role key. Used server-side to write reports and leads. |
| `RESEND_API_KEY` | ✅ | Resend API key for sending the report email to the user after lead capture. |
| `RESEND_FROM_EMAIL` | ✅ | The `From` address for outbound emails, e.g. `reports@tokensaver.vercel.app`. |
| `NEXT_PUBLIC_BASE_URL` | ✅ | The canonical base URL of the deployment, e.g. `https://tokensaver.vercel.app`. Used to build shareable report links and OG image URLs. |

All secrets must be set in `.env.local` for local development and in Vercel project settings for production. Never commit `.env.local`.

---

## Trade-off Decisions

### 1. In-memory rate limiting vs Redis

The `/api/intake` endpoint rate-limits to 10 requests per hour per IP using a plain `Map` stored in the Next.js server process. This resets on restart and does not work across multiple Vercel function instances. Redis (via Upstash) would solve both problems with minimal code change. The in-memory approach was chosen for MVP because it has zero infrastructure cost, zero latency overhead, and is good enough to prevent abuse at low traffic. Upgrade path: replace the `rateLimitStore` Map with an Upstash Redis client and an atomic `INCR`/`EXPIRE` command.

### 2. Client-side cost calculation vs server-side

`calculateCosts()` runs entirely in the browser. This keeps the results page instant — no network round-trip after the form is filled. It is safe to do client-side because the pricing data is public, the calculation is deterministic, and there is no secret or user-specific data involved. The only thing that could go stale is the pricing table, which is updated manually in `pricing-data.ts`. If the app ever needs server-authoritative numbers (e.g. for billing integrations), the same function can be called in a Route Handler without change.

### 3. nanoid for report IDs vs UUID

Report IDs use `nanoid` (21 random URL-safe characters by default, e.g. `V1StGXR8_Z5jdHi6B-myT`). This produces shorter, cleaner shareable URLs than a standard UUID (`550e8400-e29b-41d4-a716-446655440000`). The collision probability is equivalent at the scale of tens of millions of IDs. Shorter IDs also look less intimidating in a share link, which matters for virality.

### 4. Supabase vs PlanetScale

Supabase was chosen over PlanetScale for two reasons. First, the free tier covers storage, auth, and an edge-deployed Postgres instance in one place — PlanetScale dropped its free tier in 2024. Second, if TokenSaver later adds user accounts or file uploads (e.g. billing CSV import), Supabase Auth and Supabase Storage are already in the same project with no extra infrastructure. PlanetScale has better MySQL scaling, but Postgres with connection pooling via Supabase's built-in pgBouncer is sufficient for this workload.

### 5. GPT-4o-mini for intake vs other models

The plain-English intake step uses `gpt-4o-mini` with `response_format: { type: "json_object" }`. It is the cheapest model that reliably produces valid structured JSON with multi-field extraction. At $0.15/M input + $0.60/M output, a single intake call (≈400 input tokens, ≈300 output tokens) costs roughly $0.0003 — meaning 10 requests per user at the rate limit cap costs about $0.003. GPT-4o would produce marginally better inference for ambiguous descriptions but costs 33× more. Claude 3.5 Haiku is a viable alternative at similar price, but requires a second API key, adding operational complexity for no meaningful quality gain on this task.
