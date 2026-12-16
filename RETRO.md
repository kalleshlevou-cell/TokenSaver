# Retrospective

## 1. What did you build and why does it matter?

TokenSaver is a free web tool that takes a plain-English description of how a startup uses LLM APIs and produces a cost breakdown with specific savings recommendations. You type something like "we run GPT-4o for customer support, about 50,000 requests a month with 800 input tokens and 300 output tokens on average" and in under 15 seconds you get a shareable report showing your current monthly spend, what you'd save by switching to a cheaper model, what you'd save by enabling prompt caching, and what you'd save by batching non-latency-sensitive requests.

This matters for a few reasons. First, LLM API pricing is genuinely confusing — input tokens, output tokens, cache reads, cache writes, batch discounts, context window tiers — and most engineers are flying blind on the actual unit economics. Second, the gap between "we're using GPT-4o for everything" and "we could use GPT-4o-mini for 80% of requests" is real money: switching a 50k-request-per-month workload from GPT-4o to GPT-4o-mini saves roughly $1,900/month on input alone. Third, startups at the Series A–B stage are increasingly being asked by investors to show LLM unit economics, and there's no quick calculator that speaks their language.

The business logic is straightforward: TokenSaver is a top-of-funnel tool for Meterline. Users who find meaningful savings and want to act on them (specifically the committed capacity angle) are warm leads.

---

## 2. What technical decision are you most proud of?

Keeping `calculateCosts()` entirely client-side. The temptation with any "calculate and save" flow is to do the calculation on the server, which adds latency, server costs, and a failure mode. But there's no good reason for this calculation to be server-side: the pricing data is public, the formula is deterministic, and there's nothing sensitive in the inputs that would be a security risk to expose to the browser.

The result is that the results page appears instantly after the user fills out the form — zero network round-trip, zero loading state, zero failure mode for the core value-delivery step. The only server call in the happy path is `POST /api/reports` to persist the result, and that happens in the background. Even if Supabase is down, the user still sees their cost breakdown.

This also made testing straightforward. The cost engine is a pure function: `calculateCosts(workloads) → CostResult`. The five unit tests cover it without any mocking, without any HTTP fixtures, and without any database setup. Pure input-output.

---

## 3. What would you do differently with another week?

I would tackle two things. First, CSV import. Right now users have to describe their workload in plain English, which introduces a lossy inference step. Almost every LLM provider has an export format — OpenAI usage CSV, Anthropic usage API, etc. Parsing a real usage export would produce far more accurate recommendations and remove the "is this inferred correctly?" friction from the form. The intake API would become an optional fast-path rather than the primary path.

Second, I would run the first ten customer conversations before shipping, not after. The GTM plan calls for a Show HN post and cold outreach to YC companies, but I don't actually know if the savings report format is what CTOs want to see, or if they'd rather see a comparison table, or a waterfall chart, or just a one-line dollar figure. A week of conversations would change at least some of the UI decisions. Right now the product is built on reasonable assumptions, not validated user needs.

---

## 4. What did you learn about LLM pricing that surprised you?

Two things. First, prompt caching is much cheaper than I expected and much less widely used. OpenAI charges $1.25/M for cache reads on GPT-4o, compared to $5.00/M for regular input tokens — a 75% discount. For workloads with a repeated system prompt (which is almost every chatbot and RAG pipeline), the savings are immediate and require zero quality trade-off. It's just a flag in the API call. The fact that many teams don't use it is not a knowledge gap about pricing so much as a habit of copy-pasting from examples that don't include caching.

Second, the output-to-input price ratio varies enormously across providers. OpenAI's GPT-4o charges 3× more for output tokens than input ($15/M vs $5/M). Anthropic's Claude 3.5 Sonnet charges 5× more ($15/M vs $3/M). But Mistral 7B charges the same price for both ($0.025/M). This matters a lot for agentic workloads, which tend to produce long chains of reasoning tokens. A workload that looks cheap on input can be expensive on output, and teams that quote their costs based on input prices alone are systematically underestimating.

---

## 5. What's the riskiest assumption in the business model?

The riskiest assumption is that TokenSaver can reliably identify savings that are large enough to motivate a Meterline referral. The model works like this: user discovers $X/month in potential savings → some subset commits to acting on that → Meterline captures the committed capacity deal → TokenSaver earns a referral fee.

The break in that chain I'm least confident about is "some subset commits to acting on that." Discovering a saving and acting on it are very different things. Switching from GPT-4o to GPT-4o-mini requires engineering time, regression testing, and someone to make the call that quality is good enough. Enabling prompt caching requires refactoring the prompt structure. These are not zero-effort changes. Users who are already paying $10k/month have already made infrastructure decisions that are hard to unwind.

The assumption that a free calculator translates into referral-ready intent is unvalidated. The first 20 customer conversations should specifically probe: "If you saw this report, what would you actually do next?" If the answer is "file it away as interesting" rather than "act on it this sprint," the funnel is broken and the GTM needs to change before the referral mechanic can work.
