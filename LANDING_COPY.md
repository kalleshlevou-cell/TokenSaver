# Landing Copy

## Hero Section

**Headline:**
> Your LLM bill is probably 3× too high.

**Subheadline:**
> TokenSaver analyzes your workload and shows you exactly where the money goes — and how to cut it.

**CTA button:**
> Calculate My Savings — Free

**Supporting micro-copy beneath CTA:**
No account needed. Results in under 15 seconds.

---

## Social Proof Block

> ⚠️ **MOCK — these testimonials are fictional and must be replaced with real quotes before launch.**

---

> *"We found $2,400/month in savings in about 10 minutes. Switching to GPT-4o-mini on our classification pipeline was a no-brainer once we saw the number."*
>
> — **Jordan K.**, CTO at **Vaultly** *(fictional)*

---

> *"I always knew we were probably overpaying, but I didn't have a clean breakdown. TokenSaver gave me exactly what I needed to present to the board."*
>
> — **Sam R.**, ML Engineer at **Dataform AI** *(fictional)*

---

> *"The prompt caching recommendation alone saved us $800/month. We hadn't set it up because we didn't know how much it was costing us not to."*
>
> — **Alex T.**, Founder at **Parsify** *(fictional)*

---

## FAQ

**What is TokenSaver?**

TokenSaver is a free web tool that takes a plain-English description of how you use LLM APIs — which models, how many requests per month, typical input and output lengths — and produces a cost breakdown with specific savings recommendations. It identifies potential savings from model downgrades, prompt caching, and batch processing, then gives you a shareable report with the numbers.

**Is my data safe?**

The description you type is sent to OpenAI's API (GPT-4o-mini) to extract structured workload data. It is not stored by OpenAI for training by default under the OpenAI API terms. The extracted workload data and cost results are stored in Supabase to generate your shareable report URL. We do not sell or share your data. If you do not want to store a report, you can use the tool without submitting — the cost calculation runs entirely in your browser.

**How accurate are the savings estimates?**

The calculations use official list prices from each provider's pricing page (see PRICING_SOURCES.md for sources and dates). The accuracy of the estimate depends on how accurately your workload description reflects your actual usage. If you use the plain-English intake, some fields may be inferred — the form highlights inferred values so you can correct them before calculating. The numbers are directionally reliable for planning and conversation purposes; treat them as estimates, not invoices.

**Do I need an account?**

No. You can generate a report and get a shareable link without signing up. Submitting your email is optional — it lets us send you a copy of the report and notify you when we add new features.

**What is Meterline?**

Meterline offers committed capacity deals for LLM API usage — think of it as a reserved-instance model for AI APIs. If your report shows meaningful savings from committing to a volume tier, Meterline can help you structure and negotiate that deal. TokenSaver is a free tool; Meterline is the commercial product it connects to for users who want to act on larger savings.
