# Build Log

## Day 1 — [Date placeholder]
**Hours:** 4
**Completed:**
- Initialised Next.js 14 project with App Router, TypeScript, and Tailwind CSS
- Set up ESLint, Prettier, and Jest with `ts-jest`
- Created `.env.example` with all required variable names
- Researched and compiled pricing data for OpenAI, Anthropic, Google, Mistral, DeepSeek, and Groq from official pricing pages
- Created initial `pricing-data.ts` with `ModelPricing` type and `MODELS` array
- Scaffolded Supabase project and drafted `schema.sql`

**Blockers:** None.

**Tomorrow:** Implement the cost engine — `calculateCosts()` function and unit tests.

---

## Day 2 — [Date placeholder]
**Hours:** 5
**Completed:**
- Implemented `calculateCosts()` in `src/lib/cost-engine.ts`: current cost, downgrade savings, caching savings, batch savings
- Wrote 5 unit tests in `cost-engine.test.ts` covering the cost formula, downgrade recommendations, caching, batch discounts, and no-double-counting guard
- Wrote 5 unit tests in `pricing-data.test.ts` for `getModelsByProvider`, `getModel`, `getModel` with unknown ID, `getCheaperAlternatives`, and full MODELS integrity
- All 10 tests passing

**Blockers:** GPT-4o context caching price needed verification — cross-checked against OpenAI's pricing changelog.

**Tomorrow:** Build the UI form and plain-English intake API.

---

## Day 3 — [Date placeholder]
**Hours:** 6
**Completed:**
- Built the homepage intake form with Tailwind: free-text textarea + manual workload editor
- Implemented `POST /api/intake` with GPT-4o-mini, `response_format: json_object`, Zod validation, rate limiting (10/hr/IP), 10s timeout, and 2,000-character input cap
- Created `src/lib/intake-schema.ts` with `WorkloadLineSchema` and `IntakeOutputSchema`
- Wrote 4 unit tests in `intake-validation.test.ts`
- Wired intake response to pre-populate the manual edit form

**Blockers:** Initial system prompt produced inconsistent `taskType` values; iterating on prompt wording resolved it (see PROMPTS.md).

**Tomorrow:** Results page and Recharts visualisation.

---

## Day 4 — [Date placeholder]
**Hours:** 5
**Completed:**
- Built `/report/[id]` page: fetches report from Supabase by ID, renders cost breakdown
- Integrated Recharts: stacked bar chart showing current vs optimised cost per workload line, pie chart for savings breakdown by type (downgrade / caching / batch)
- Implemented OG image at `/api/og/[id]` using `@vercel/og`: headline savings figure over branded background
- Added `nanoid` for report ID generation in `POST /api/reports`

**Blockers:** `@vercel/og` requires Edge runtime; moved OG route to `export const runtime = 'edge'`.

**Tomorrow:** Lead capture flow, Supabase integration, Resend emails.

---

## Day 5 — [Date placeholder]
**Hours:** 5
**Completed:**
- Implemented `POST /api/leads` — validates email, inserts into `leads` table, sends report email via Resend
- Wired lead capture form into the results page (shown after report is generated)
- Implemented `POST /api/reports` — saves serialised workloads + cost results to Supabase `reports` table, returns nanoid report ID
- Added Meterline CTA button to report page
- End-to-end flow tested locally: intake → calculate → save → share → email

**Blockers:** Resend sandbox mode only sends to verified addresses; noted in `.env.example`.

**Tomorrow:** Markdown documentation, CI pipeline, final polish.

---

## Day 6 — [Date placeholder]
**Hours:** 4
**Completed:**
- Wrote all markdown documentation: README, ARCHITECTURE, BUILD_LOG, RETRO, TESTS, PRICING_SOURCES, MODEL_TIERS, PROMPTS, GTM, UNIT_ECONOMICS, CUSTOMER_CONVERSATIONS, LANDING_COPY, METRICS
- Created `.github/workflows/ci.yml`: checkout, Node 20, `npm ci`, lint, `tsc --noEmit`, `npm test`
- Final UI polish: mobile responsiveness, loading states, error messages
- Verified all tests pass in CI

**Blockers:** None.
